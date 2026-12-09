import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Bookmark, CheckCircle2, ChefHat, Clock, Heart, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS_CATALOG } from '../data/categories';
import RecipeCard from '../components/RecipeCard';
import UserAvatar from '../components/UserAvatar';

export default function MyKitchenPage() {
  const { currentUser, setAuthModalOpen, recipes, users, userProgress } = useApp();

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ChefHat className="mx-auto h-14 w-14 text-caramel-dark" />
        <h1 className="mt-4 font-display text-3xl font-bold text-espresso">Sign in to open My Kitchen</h1>
        <p className="mt-2 text-sm text-coffee">
          Track your completed 3D simulations, saved recipes, favorite creators, and cooking achievements.
        </p>
        <button
          onClick={() => setAuthModalOpen(true)}
          className="mt-6 rounded-full bg-espresso px-7 py-3 text-sm font-semibold text-cream shadow-soft"
        >
          Sign In / Join Luhmea
        </button>
      </div>
    );
  }

  const savedRecipes = recipes.filter((r) => userProgress.saved.includes(r.id));
  const viewedRecipes = recipes.filter((r) => userProgress.viewed.includes(r.id));
  const completedIds = Array.from(new Set(userProgress.completed.map((c) => c.recipeId)));
  const completedRecipes = recipes.filter((r) => completedIds.includes(r.id));
  const favoriteCreators = users.filter((u) => currentUser.following.includes(u.id));
  const unlockedIds = new Set(userProgress.unlockedAchievements.map((a) => a.id));

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Learning Stats */}
      <div className="rounded-[2rem] border border-espresso/10 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <UserAvatar user={currentUser} size="lg" className="h-16 w-16 rounded-2xl" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">Personal Dashboard</span>
              <h1 className="font-display text-3xl font-bold text-espresso">{currentUser.displayName}&rsquo;s Kitchen</h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/creator/${currentUser.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-espresso/15 bg-white/80 px-4 py-2.5 text-xs font-semibold text-espresso hover:bg-white"
            >
              Edit Profile & Photo
            </Link>
            <Link
              to="/publish"
              className="inline-flex items-center gap-2 rounded-full bg-caramel px-5 py-2.5 text-sm font-semibold text-white"
            >
              <PlusCircle className="h-4 w-4" /> Publish Recipe
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-cream-light p-4">
            <p className="text-xs text-coffee">Completed Simulations</p>
            <p className="mt-1 font-display text-2xl font-bold text-espresso">
              {userProgress.completed.filter((c) => c.via3D).length}
            </p>
          </div>
          <div className="rounded-2xl bg-cream-light p-4">
            <p className="text-xs text-coffee">Recipes Finished</p>
            <p className="mt-1 font-display text-2xl font-bold text-espresso">{userProgress.completed.length}</p>
          </div>
          <div className="rounded-2xl bg-cream-light p-4">
            <p className="text-xs text-coffee">Saved Recipes</p>
            <p className="mt-1 font-display text-2xl font-bold text-espresso">{savedRecipes.length}</p>
          </div>
          <div className="rounded-2xl bg-cream-light p-4">
            <p className="text-xs text-coffee">Achievements</p>
            <p className="mt-1 font-display text-2xl font-bold text-espresso">
              {unlockedIds.size} / {ACHIEVEMENTS_CATALOG.length}
            </p>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-espresso">
          <Award className="h-6 w-6 text-caramel-dark" /> Cooking Achievements
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const unlocked = unlockedIds.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-3xl border p-4 transition ${
                  unlocked
                    ? 'border-caramel/40 bg-white shadow-soft'
                    : 'border-espresso/10 bg-cream-dark/40 opacity-65'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream text-2xl">
                    {ach.icon}
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-espresso">{ach.title}</p>
                    <p className="text-[11px] font-semibold text-caramel-dark">
                      {unlocked ? 'Unlocked' : 'Locked'}
                    </p>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-coffee">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* My Published Recipes */}
      <section>
        <h2 className="font-display text-2xl font-bold text-espresso">
          My Published Recipes ({userProgress.published.length})
        </h2>
        {userProgress.published.length === 0 ? (
          <p className="mt-2 text-sm text-coffee">You haven&rsquo;t published a recipe yet.</p>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {userProgress.published.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </section>

      {/* Saved Recipes */}
      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-espresso">
          <Bookmark className="h-5 w-5 text-caramel-dark" /> Saved Recipes ({savedRecipes.length})
        </h2>
        {savedRecipes.length === 0 ? (
          <p className="mt-2 text-sm text-coffee">Bookmark recipes you want to cook later.</p>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedRecipes.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </section>

      {/* Completed & Recently Viewed */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-espresso">
            <CheckCircle2 className="h-5 w-5 text-sage-dark" /> Completed Lessons
          </h2>
          <div className="mt-4 space-y-2.5">
            {completedRecipes.length === 0 ? (
              <p className="text-xs text-coffee">Complete a 3D simulation or guided recipe to see it here.</p>
            ) : (
              completedRecipes.map((r) => (
                <Link
                  key={r.id}
                  to={`/recipe/${r.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-cream-light p-2.5 hover:bg-cream"
                >
                  <img src={r.coverImage} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <div>
                    <p className="text-sm font-bold text-espresso">{r.title}</p>
                    <p className="text-xs text-coffee">{r.difficulty}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-espresso">
            <Heart className="h-5 w-5 text-rose-500" /> Favorite Creators ({favoriteCreators.length})
          </h2>
          <div className="mt-4 space-y-2.5">
            {favoriteCreators.length === 0 ? (
              <p className="text-xs text-coffee">Follow creators in the Community Kitchen.</p>
            ) : (
              favoriteCreators.map((c) => (
                <Link
                  key={c.id}
                  to={`/creator/${c.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-cream-light p-2.5 hover:bg-cream"
                >
                  <UserAvatar user={c} size="md" className="h-11 w-11" />
                  <div>
                    <p className="text-sm font-bold text-espresso">{c.displayName}</p>
                    <p className="text-xs text-coffee">@{c.username}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Recently Viewed */}
      {viewedRecipes.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-espresso">
            <Clock className="h-5 w-5 text-coffee" /> Recently Viewed
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {viewedRecipes.slice(0, 4).map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
