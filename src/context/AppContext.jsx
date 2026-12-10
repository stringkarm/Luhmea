import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { cloudEnabled, pullCloudData, pushCloudData, pullUserState, deleteCloudRecipe } from '../lib/cloudSync';
import { INITIAL_CATEGORIES, ACHIEVEMENTS_CATALOG } from '../data/categories';
import { SEED_USERS } from '../data/seedUsers';
import { SEED_RECIPES, SEED_COMMENTS, SEED_REPORTS } from '../data/seedRecipes';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEY = 'luhmea_platform_state_v2';
const ADMIN_EMAIL = 'kareumdevsupport@gmail.com';
const ADMIN_FOLLOWERS = 1000000;

const isMainAdmin = (u) => (u?.email || '').toLowerCase() === ADMIN_EMAIL;

// Adds derived fields: verified + displayed follower count. The main admin is always
// verified, has 1,000,000 followers and follows nobody.
function normalizeUser(u) {
  if (isMainAdmin(u)) {
    return { ...u, role: 'admin', verified: true, following: [], followerCount: ADMIN_FOLLOWERS };
  }
  return { ...u, verified: Boolean(u.verified), followerCount: (u.followers || []).length };
}

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        categories: parsed.categories || INITIAL_CATEGORIES,
        users: parsed.users || SEED_USERS,
        recipes: parsed.recipes || SEED_RECIPES,
        comments: parsed.comments || SEED_COMMENTS,
        reports: parsed.reports || SEED_REPORTS,
        currentUserId: parsed.currentUserId ?? null,
        savedByUser: parsed.savedByUser || {},
        viewedByUser: parsed.viewedByUser || {},
        completedByUser: parsed.completedByUser || {},
        userRatings: parsed.userRatings || {},
      };
    }
  } catch {
    // Fallback to seed data
  }

  return {
    categories: INITIAL_CATEGORIES,
    users: SEED_USERS,
    recipes: SEED_RECIPES,
    comments: SEED_COMMENTS,
    reports: SEED_REPORTS,
    currentUserId: null,
    savedByUser: {},
    viewedByUser: {},
    completedByUser: {},
    userRatings: {},
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [toast, setToast] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3300 ? null : prev));
    }, 3500);
  };

  // Sync Supabase Auth session when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const syncSupabaseUser = (sbUser) => {
      if (!sbUser) {
        setState((prev) => ({ ...prev, currentUserId: null }));
        return;
      }
      const meta = sbUser.user_metadata || {};
      const mappedUser = {
        id: sbUser.id,
        username: meta.username || sbUser.email?.split('@')[0] || 'creator',
        displayName: meta.displayName || sbUser.email?.split('@')[0] || 'Luhmea Chef',
        email: sbUser.email,
        role: sbUser.email === 'kareumdevsupport@gmail.com' ? 'admin' : 'creator',
        avatar: meta.avatar || null,
        bio: meta.bio || 'Home cook exploring Luhmea.',
        specialties: meta.specialties || ['Beginner cook'],
        followers: [],
        following: ['user-luhmea-official'],
        featuredRecipeId: null,
      };
      setState((prev) => {
        const exists = prev.users.some((u) => u.id === mappedUser.id);
        return {
          ...prev,
          users: exists ? prev.users : [...prev.users, mappedUser],
          currentUserId: mappedUser.id,
        };
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        syncSupabaseUser(data.session.user);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSupabaseUser(session?.user || null);
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const users = useMemo(() => state.users.map(normalizeUser), [state.users]);
  const currentUser = useMemo(
    () => users.find((u) => u.id === state.currentUserId) || null,
    [users, state.currentUserId]
  );

  // ---- Supabase cloud sync ----
  const syncedUserRef = useRef(null);

  // Pull shared data (and personal progress after sign-in)
  useEffect(() => {
    if (!cloudEnabled) return;
    let cancelled = false;
    (async () => {
      const merged = await pullCloudData(stateRef.current);
      if (cancelled) return;
      const uid = stateRef.current.currentUserId;
      const personal = uid && uid.length > 20 ? await pullUserState(uid) : null;
      if (cancelled) return;
      setState((prev) => {
        const next = merged && !merged.error ? { ...prev, ...merged } : prev;
        if (personal && uid) {
          const union = (a, b) => Array.from(new Set([...(a || []), ...(b || [])]));
          const localDone = prev.completedByUser[uid] || [];
          const remoteDone = personal.completed || [];
          const doneKeys = new Set(localDone.map((c) => `${c.recipeId}|${c.completedAt}`));
          return {
            ...next,
            savedByUser: { ...prev.savedByUser, [uid]: union(prev.savedByUser[uid], personal.saved) },
            viewedByUser: { ...prev.viewedByUser, [uid]: union(prev.viewedByUser[uid], personal.viewed) },
            completedByUser: {
              ...prev.completedByUser,
              [uid]: [...localDone, ...remoteDone.filter((c) => !doneKeys.has(`${c.recipeId}|${c.completedAt}`))],
            },
            userRatings: { ...(personal.ratings || {}), ...prev.userRatings },
          };
        }
        return next;
      });
      syncedUserRef.current = uid || 'anon';
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentUserId]);

  // Push local changes (debounced) once the initial pull finished
  useEffect(() => {
    if (!cloudEnabled || !currentUser) return undefined;
    if (syncedUserRef.current !== currentUser.id) return undefined;
    const t = setTimeout(() => {
      pushCloudData(state, currentUser).catch((e) => console.warn('[Luhmea] sync error', e));
    }, 1200);
    return () => clearTimeout(t);
  }, [state, currentUser]);

  // Real Auth Actions
  const signIn = async (email, password) => {
    if (!email?.trim() || !password) {
      showToast('Please enter your email and password.', 'error');
      return false;
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        showToast(error.message, 'error');
        return false;
      }
      if (data?.user) {
        setAuthModalOpen(false);
        showToast(`Welcome back, ${data.user.user_metadata?.displayName || data.user.email}!`);
        return true;
      }
    }

    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      showToast('Invalid email or password. Please create an account if you are new.', 'error');
      return false;
    }
    if (found.isSuspended) {
      showToast('This account has been suspended by an administrator.', 'error');
      return false;
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    setAuthModalOpen(false);
    showToast(`Welcome back, ${found.displayName}!`);
    return true;
  };

  const registerUser = async ({ displayName, username, email, password, bio, specialties }) => {
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!cleanUsername || !displayName.trim() || !email.trim() || !password || password.length < 6) {
      showToast('Fill in all fields (password must be at least 6 characters).', 'error');
      return false;
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            displayName: displayName.trim(),
            username: cleanUsername,
            bio: bio?.trim() || 'Home cook exploring Luhmea.',
            specialties: specialties?.length ? specialties : ['Beginner cook'],
          },
        },
      });
      if (error) {
        showToast(error.message, 'error');
        return false;
      }
      if (data?.session) {
        await supabase.auth.signOut();
      }
      showToast('Account created! Please sign in with your new account.');
      return true;
    }

    const exists = state.users.some(
      (u) => u.username.toLowerCase() === cleanUsername || u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      showToast('Username or email is already registered.', 'error');
      return false;
    }
    const newUser = {
      id: `user-${Date.now()}`,
      username: cleanUsername,
      displayName: displayName.trim(),
      email: email.trim(),
      password,
      role: email.trim().toLowerCase() === 'kareumdevsupport@gmail.com' ? 'admin' : 'creator',
      avatar: null,
      bio: bio?.trim() || 'Home cook exploring Luhmea.',
      specialties: specialties?.length ? specialties : ['Beginner cook'],
      followers: [],
      following: ['user-luhmea-official'],
      featuredRecipeId: null,
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));
    showToast('Account created! Please sign in to continue.');
    return true;
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out of Luhmea.', 'info');
  };

  const resetPassword = async (email, newPassword) => {
    if (!email?.trim()) {
      showToast('Please enter your email address.', 'error');
      return false;
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin,
      });
      if (error) {
        showToast(error.message, 'error');
        return false;
      }
      showToast('Password reset link sent! Check your email inbox.', 'info');
      return true;
    }

    if (!newPassword || newPassword.length < 6) {
      showToast('Please enter a new password (at least 6 characters).', 'error');
      return false;
    }
    const exists = state.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!exists) {
      showToast('No account found with that email address.', 'error');
      return false;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() ? { ...u, password: newPassword } : u
      ),
    }));
    showToast('Password updated! You can now sign in.');
    return true;
  };

  const updateProfile = async (updates) => {
    if (!currentUser) return false;
    const next = { ...updates };

    if ('displayName' in next) {
      next.displayName = (next.displayName || '').trim();
      if (next.displayName.length < 2) {
        showToast('Name must be at least 2 characters.', 'error');
        return false;
      }
    }
    if ('username' in next) {
      const clean = (next.username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (clean.length < 3) {
        showToast('Username must be at least 3 characters (letters, numbers, underscore).', 'error');
        return false;
      }
      if (state.users.some((u) => u.id !== currentUser.id && (u.username || '').toLowerCase() === clean)) {
        showToast('That username is already taken.', 'error');
        return false;
      }
      next.username = clean;
    }
    // Users can never change their own verification/role/follower data from here
    delete next.verified;
    delete next.role;
    delete next.followerCount;

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...next } : u)),
    }));

    if (cloudEnabled && ('displayName' in next || 'username' in next)) {
      supabase.auth
        .updateUser({
          data: {
            ...(next.displayName ? { displayName: next.displayName } : {}),
            ...(next.username ? { username: next.username } : {}),
          },
        })
        .catch(() => {});
    }
    showToast('Profile updated.');
    return true;
  };

  // Admin only: grant / remove the verified badge
  const toggleVerified = async (userId) => {
    if (currentUser?.role !== 'admin') return;
    const target = users.find((u) => u.id === userId);
    if (!target || isMainAdmin(target)) return;
    const nextValue = !target.verified;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, verified: nextValue } : u)),
    }));
    if (cloudEnabled && userId.length > 20) {
      const { error } = await supabase.from('profiles').update({ verified: nextValue }).eq('id', userId);
      if (error) console.warn('[Luhmea] verify update failed:', error.message);
    }
    showToast(nextValue ? `${target.displayName} is now verified.` : `Removed verification from ${target.displayName}.`, 'info');
  };

  // Category Management
  const addCategory = ({ name, group, description }) => {
    if (!name.trim()) return null;
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (state.categories.some((c) => c.id === slug)) {
      showToast('Category already exists.', 'error');
      return null;
    }
    const newCat = {
      id: slug,
      name: name.trim(),
      group: group === 'beverage' ? 'beverage' : 'food',
      icon: group === 'beverage' ? 'CupSoda' : 'ChefHat',
      description: description?.trim() || 'Community-added culinary category.',
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    showToast(`Added "${newCat.name}" category.`);
    return newCat;
  };

  // Recipe CRUD
  const publishRecipe = (recipeInput) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      showToast('Please sign in to publish a recipe.', 'error');
      return null;
    }
    const newRecipe = {
      ...recipeInput,
      id: `recipe-${Date.now()}`,
      authorId: currentUser.id,
      isOfficial: false,
      isFeatured: false,
      rating: 5.0,
      ratingCount: 1,
      likes: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      recipes: [newRecipe, ...prev.recipes],
    }));
    showToast('Recipe published to Community Kitchen!');
    return newRecipe;
  };

  const updateRecipe = (recipeId, updates) => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.map((r) => (r.id === recipeId ? { ...r, ...updates } : r)),
    }));
    showToast('Recipe updated.');
  };

  const deleteRecipe = (recipeId) => {
    deleteCloudRecipe(recipeId);
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.filter((r) => r.id !== recipeId),
    }));
    showToast('Recipe deleted.', 'info');
  };

  // Interactions
  const toggleLike = (recipeId) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.map((r) => {
        if (r.id !== recipeId) return r;
        const hasLiked = r.likes.includes(currentUser.id);
        return {
          ...r,
          likes: hasLiked ? r.likes.filter((id) => id !== currentUser.id) : [...r.likes, currentUser.id],
        };
      }),
    }));
  };

  const toggleSave = (recipeId) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setState((prev) => {
      const currentSaved = prev.savedByUser[currentUser.id] || [];
      const exists = currentSaved.includes(recipeId);
      const nextSaved = exists ? currentSaved.filter((id) => id !== recipeId) : [recipeId, ...currentSaved];
      showToast(exists ? 'Removed from Saved Recipes.' : 'Saved to My Kitchen!');
      return {
        ...prev,
        savedByUser: { ...prev.savedByUser, [currentUser.id]: nextSaved },
      };
    });
  };

  const toggleFollow = (targetUserId) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (targetUserId === currentUser.id) return;
    if (isMainAdmin(currentUser)) {
      showToast('The administrator account does not follow anyone.', 'info');
      return;
    }
    setState((prev) => {
      const isFollowing = currentUser.following.includes(targetUserId);
      return {
        ...prev,
        users: prev.users.map((u) => {
          if (u.id === currentUser.id) {
            return {
              ...u,
              following: isFollowing
                ? u.following.filter((id) => id !== targetUserId)
                : [...u.following, targetUserId],
            };
          }
          if (u.id === targetUserId) {
            return {
              ...u,
              followers: isFollowing
                ? u.followers.filter((id) => id !== currentUser.id)
                : [...u.followers, currentUser.id],
            };
          }
          return u;
        }),
      };
    });
  };

  const addComment = (recipeId, body) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (!body.trim()) return;
    const newComment = {
      id: `comment-${Date.now()}`,
      recipeId,
      userId: currentUser.id,
      body: body.trim(),
      createdAt: new Date().toISOString(),
      isHidden: false,
    };
    setState((prev) => ({ ...prev, comments: [newComment, ...prev.comments] }));
    showToast('Comment posted!');
  };

  const rateRecipe = (recipeId, stars) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const key = `${currentUser.id}:${recipeId}`;
    setState((prev) => {
      const alreadyRated = prev.userRatings[key];
      return {
        ...prev,
        userRatings: { ...prev.userRatings, [key]: stars },
        recipes: prev.recipes.map((r) => {
          if (r.id !== recipeId) return r;
          const total = r.rating * r.ratingCount;
          if (alreadyRated) {
            const nextAvg = (total - alreadyRated + stars) / r.ratingCount;
            return { ...r, rating: Number(nextAvg.toFixed(1)) };
          }
          const nextCount = r.ratingCount + 1;
          const nextAvg = (total + stars) / nextCount;
          return { ...r, rating: Number(nextAvg.toFixed(1)), ratingCount: nextCount };
        }),
      };
    });
    showToast(`Rated ${stars} stars!`);
  };

  const markRecipeViewed = (recipeId) => {
    if (!currentUser) return;
    setState((prev) => {
      const existing = prev.viewedByUser[currentUser.id] || [];
      const next = [recipeId, ...existing.filter((id) => id !== recipeId)].slice(0, 12);
      return {
        ...prev,
        viewedByUser: { ...prev.viewedByUser, [currentUser.id]: next },
      };
    });
  };

  const markRecipeCompleted = (recipeId, via3D = false) => {
    if (!currentUser) {
      showToast('Simulation completed! Sign in to save achievements to My Kitchen.');
      return;
    }
    setState((prev) => {
      const list = prev.completedByUser[currentUser.id] || [];
      const entry = { recipeId, via3D, completedAt: new Date().toISOString() };
      return {
        ...prev,
        completedByUser: {
          ...prev.completedByUser,
          [currentUser.id]: [entry, ...list],
        },
      };
    });
    showToast(via3D ? '3D Simulation completed! Progress saved.' : 'Recipe marked as completed!');
  };

  const submitReport = ({ targetType, targetId, reason, details }) => {
    const newReport = {
      id: `report-${Date.now()}`,
      reporterId: currentUser?.id || 'guest',
      targetType,
      targetId,
      reason,
      details: details || '',
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, reports: [newReport, ...prev.reports] }));
    showToast('Report submitted for moderator review.', 'info');
  };

  const resolveReport = (reportId, status = 'resolved') => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((rep) => (rep.id === reportId ? { ...rep, status } : rep)),
    }));
    showToast(`Report marked as ${status}.`);
  };

  const toggleHideComment = (commentId) => {
    setState((prev) => ({
      ...prev,
      comments: prev.comments.map((c) => (c.id === commentId ? { ...c, isHidden: !c.isHidden } : c)),
    }));
  };

  const toggleFeaturedRecipe = (recipeId) => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.map((r) => (r.id === recipeId ? { ...r, isFeatured: !r.isFeatured } : r)),
    }));
  };

  const toggleSuspendUser = (userId) => {
    if (userId === currentUser?.id) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, isSuspended: !u.isSuspended } : u)),
    }));
  };

  const userProgress = useMemo(() => {
    if (!currentUser) {
      return { saved: [], viewed: [], completed: [], published: [], unlockedAchievements: [] };
    }
    const saved = state.savedByUser[currentUser.id] || [];
    const viewed = state.viewedByUser[currentUser.id] || [];
    const completed = state.completedByUser[currentUser.id] || [];
    const published = state.recipes.filter((r) => r.authorId === currentUser.id);

    const beverageSims = completed.filter((c) => {
      const r = state.recipes.find((rec) => rec.id === c.recipeId);
      const cat = state.categories.find((catItem) => catItem.id === r?.categoryId);
      return c.via3D && cat?.group === 'beverage';
    }).length;

    const foodSims = completed.filter((c) => {
      const r = state.recipes.find((rec) => rec.id === c.recipeId);
      const cat = state.categories.find((catItem) => catItem.id === r?.categoryId);
      return c.via3D && cat?.group === 'food';
    }).length;

    const dessertCompleted = completed.some((c) => {
      const r = state.recipes.find((rec) => rec.id === c.recipeId);
      return ['desserts', 'cakes-pastries', 'no-bake-recipes'].includes(r?.categoryId);
    });

    const unlockedAchievements = ACHIEVEMENTS_CATALOG.filter((ach) => {
      if (ach.type === 'beverage_sim') return beverageSims >= ach.threshold;
      if (ach.type === 'food_sim') return foodSims >= ach.threshold;
      if (ach.type === 'dessert') return dessertCompleted || saved.some((id) => {
        const r = state.recipes.find((rec) => rec.id === id);
        return ['desserts', 'cakes-pastries', 'no-bake-recipes'].includes(r?.categoryId);
      });
      if (ach.type === 'total_completed') return completed.length >= ach.threshold;
      if (ach.type === 'published') return published.length >= ach.threshold;
      if (ach.type === 'saved') return saved.length >= ach.threshold;
      return false;
    });

    return { saved, viewed, completed, published, unlockedAchievements };
  }, [currentUser, state]);

  const value = {
    ...state,
    users,
    currentUser,
    toggleVerified,
    userProgress,
    toast,
    authModalOpen,
    setAuthModalOpen,
    showToast,
    signIn,
    registerUser,
    signOut,
    resetPassword,
    updateProfile,
    addCategory,
    publishRecipe,
    updateRecipe,
    deleteRecipe,
    toggleLike,
    toggleSave,
    toggleFollow,
    addComment,
    rateRecipe,
    markRecipeViewed,
    markRecipeCompleted,
    submitReport,
    resolveReport,
    toggleHideComment,
    toggleFeaturedRecipe,
    toggleSuspendUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
