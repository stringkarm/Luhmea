import { supabase, isSupabaseConfigured } from './supabaseClient';

const ADMIN_EMAIL = 'kareumdevsupport@gmail.com';

export const cloudEnabled = isSupabaseConfigured && Boolean(supabase);

function byId(list) {
  const map = new Map();
  list.forEach((item) => map.set(item.id, item));
  return map;
}

function mergeById(local, remote) {
  const map = byId(local);
  remote.forEach((item) => map.set(item.id, { ...(map.get(item.id) || {}), ...item }));
  return Array.from(map.values());
}

/** Download shared data from Supabase and merge it into local state. */
export async function pullCloudData(state) {
  if (!cloudEnabled) return null;
  const [cats, recs, coms, profs] = await Promise.all([
    supabase.from('categories').select('id,data'),
    supabase.from('recipes').select('id,data'),
    supabase.from('comments').select('id,data'),
    supabase.from('profiles').select('id,username,display_name,email,role,verified,data'),
  ]);

  const firstError = [cats, recs, coms, profs].find((r) => r.error)?.error;
  if (firstError) {
    console.warn('[Luhmea] Supabase pull failed:', firstError.message);
    return { error: firstError.message };
  }

  const remoteCategories = (cats.data || []).map((r) => ({ ...r.data, id: r.id }));
  const remoteRecipes = (recs.data || []).map((r) => ({ ...r.data, id: r.id }));
  const remoteComments = (coms.data || []).map((r) => ({ ...r.data, id: r.id }));
  const remoteUsers = (profs.data || []).map((p) => ({
    followers: [],
    following: [],
    specialties: [],
    ...p.data,
    id: p.id,
    username: p.username,
    displayName: p.display_name,
    email: p.email,
    role: p.role,
    verified: Boolean(p.verified),
  }));

  return {
    categories: mergeById(state.categories, remoteCategories),
    recipes: mergeById(state.recipes, remoteRecipes),
    comments: mergeById(state.comments, remoteComments),
    users: mergeById(state.users, remoteUsers),
  };
}

const lastPushed = {};
function changed(key, value) {
  const json = JSON.stringify(value);
  if (lastPushed[key] === json) return false;
  lastPushed[key] = json;
  return true;
}

async function run(label, promise) {
  const { error } = await promise;
  if (error) console.warn(`[Luhmea] Supabase ${label} failed:`, error.message);
  return !error;
}

/** Upload the signed-in user's data (admin uploads everything, incl. official recipes). */
export async function pushCloudData(state, currentUser) {
  if (!cloudEnabled || !currentUser) return;
  const { data: sess } = await supabase.auth.getSession();
  if (!sess?.session) return; // only real Supabase sessions can write
  const uid = sess.session.user.id;
  if (currentUser.id !== uid) return;
  const isAdmin = sess.session.user.email === ADMIN_EMAIL;

  // profile
  // eslint-disable-next-line no-unused-vars
  const { password, id, username, displayName, email, role, verified, followerCount, ...rest } = currentUser;
  const profileRow = { id: uid, username, display_name: displayName, email, role, data: rest, updated_at: new Date().toISOString() };
  if (changed('profile', profileRow)) await run('profile upsert', supabase.from('profiles').upsert(profileRow));

  // categories
  const cats = state.categories.map((c) => ({ id: c.id, data: c }));
  if (changed('categories', cats)) {
    await run(
      'categories upsert',
      supabase.from('categories').upsert(cats, { onConflict: 'id', ignoreDuplicates: !isAdmin })
    );
  }

  // recipes
  const myRecipes = state.recipes
    .filter((r) => isAdmin || r.authorId === uid)
    .map((r) => ({
      id: r.id,
      author_id: r.authorId || null,
      title: r.title || null,
      category_id: r.categoryId || null,
      is_official: Boolean(r.isOfficial),
      data: r,
      updated_at: new Date().toISOString(),
    }));
  if (myRecipes.length && changed('recipes', myRecipes)) {
    await run('recipes upsert', supabase.from('recipes').upsert(myRecipes));
  }

  // comments
  const myComments = state.comments
    .filter((c) => isAdmin || c.userId === uid)
    .map((c) => ({ id: c.id, recipe_id: c.recipeId, user_id: c.userId, data: c }));
  if (myComments.length && changed('comments', myComments)) {
    await run('comments upsert', supabase.from('comments').upsert(myComments));
  }

  // reports
  const myReports = state.reports
    .filter((r) => isAdmin || r.reporterId === uid)
    .map((r) => ({ id: r.id, reporter_id: r.reporterId, data: r }));
  if (myReports.length && changed('reports', myReports)) {
    await run('reports upsert', supabase.from('reports').upsert(myReports));
  }

  // personal progress
  const ratings = {};
  Object.entries(state.userRatings || {}).forEach(([k, v]) => {
    if (k.startsWith(`${uid}:`)) ratings[k] = v;
  });
  const stateRow = {
    user_id: uid,
    saved: state.savedByUser[uid] || [],
    viewed: state.viewedByUser[uid] || [],
    completed: state.completedByUser[uid] || [],
    ratings,
    updated_at: new Date().toISOString(),
  };
  if (changed('user_state', stateRow)) await run('user_state upsert', supabase.from('user_state').upsert(stateRow));
}

/** Load personal progress after sign-in. */
export async function pullUserState(uid) {
  if (!cloudEnabled) return null;
  const { data, error } = await supabase.from('user_state').select('*').eq('user_id', uid).maybeSingle();
  if (error || !data) return null;
  return data;
}

export async function deleteCloudRecipe(id) {
  if (!cloudEnabled) return;
  await run('recipe delete', supabase.from('recipes').delete().eq('id', id));
}
