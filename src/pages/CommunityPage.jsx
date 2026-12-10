import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Users, Flame, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import RecipeCard from '../components/RecipeCard';
import UserAvatar from '../components/UserAvatar';
import VerifiedBadge, { formatCount } from '../components/VerifiedBadge';

export default function CommunityPage() {
  const { recipes, categories, users } = useApp();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  const communityRecipes = useMemo(() => {
    return recipes
      .filter((r) => !r.isOfficial)
      .filter((r) => (categoryFilter === 'all' ? true : r.categoryId === categoryFilter))
      .filter((r) => (difficultyFilter === 'all' ? true : r.difficulty === difficultyFilter))
      .sort((a, b) => {
        if (sortBy === 'latest') return new Date(b.createdAt) - new Date(a.createdAt);
        return b.likes.length - a.likes.length;
      });
  }, [recipes, categoryFilter, difficultyFilter, sortBy]);

  const creators = users.filter((u) => u.id !== 'user-luhmea-official');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border border-espresso/10 bg-white p-6 shadow-soft sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-caramel-dark">
            <Users className="h-4 w-4" /> Community Kitchen
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-espresso sm:text-4xl">
            Cook Together & Share Your Craft
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-coffee">
            Discover homemade drinks, student meals, and signature dishes published by fellow Luhmea creators.
          </p>
        </div>
        <Link
          to="/publish"
          className="inline-flex items-center gap-2 rounded-full bg-caramel px-6 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-caramel-dark"
        >
          <PlusCircle className="h-4 w-4" /> Publish a Recipe
        </Link>
      </div>

      {/* Creators Strip */}
      <div className="mt-10">
        <h2 className="font-display text-2xl font-bold text-espresso">Active Creators</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {creators.map((creator) => {
            const creatorRecipes = recipes.filter((r) => r.authorId === creator.id);
            return (
              <Link
                key={creator.id}
                to={`/creator/${creator.id}`}
                className="flex flex-col rounded-3xl border border-espresso/10 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-caramel"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar user={creator} size="lg" className="h-12 w-12 rounded-2xl" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 truncate font-display text-base font-bold text-espresso">
                      <span className="truncate">{creator.displayName}</span>
                      <VerifiedBadge user={creator} />
                    </p>
                    <p className="truncate text-xs text-coffee">@{creator.username}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-xs text-coffee">{creator.bio}</p>
                <div className="mt-auto flex items-center justify-between pt-4 text-[11px] font-semibold text-caramel-dark">
                  <span>{creatorRecipes.length} recipe(s)</span>
                  <span>{formatCount(creator.followerCount)} followers</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Community Feed Filters */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold text-espresso">Community Recipe Feed</h2>
        <div className="flex flex-wrap gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-espresso/15 bg-white px-4 py-2 text-xs font-semibold text-espresso"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded-full border border-espresso/15 bg-white px-4 py-2 text-xs font-semibold text-espresso"
          >
            <option value="all">Any Difficulty</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <button
            onClick={() => setSortBy('popular')}
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold ${
              sortBy === 'popular' ? 'bg-espresso text-cream' : 'bg-white text-espresso'
            }`}
          >
            <Flame className="h-3.5 w-3.5" /> Popular
          </button>
          <button
            onClick={() => setSortBy('latest')}
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold ${
              sortBy === 'latest' ? 'bg-espresso text-cream' : 'bg-white text-espresso'
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> Latest
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {communityRecipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}
