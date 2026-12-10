import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock, Star, Box, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import UserAvatar from './UserAvatar';
import VerifiedBadge from './VerifiedBadge';

export default function RecipeCard({ recipe }) {
  const { categories, users, currentUser, savedByUser, toggleSave } = useApp();
  const category = categories.find((c) => c.id === recipe.categoryId);
  const author = users.find((u) => u.id === recipe.authorId);
  const isSaved = currentUser ? (savedByUser[currentUser.id] || []).includes(recipe.id) : false;

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl border border-white/60 bg-white/65 shadow-soft backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-dark">
        <Link to={`/recipe/${recipe.id}`}>
          <img
            src={recipe.coverImage}
            alt={recipe.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {recipe.isOfficial ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-espresso/90 px-2.5 py-1 text-[11px] font-semibold text-cream backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-caramel-light" />
              Official
            </span>
          ) : (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-espresso backdrop-blur-sm">
              Community
            </span>
          )}
          {recipe.has3DSimulation && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-dark/95 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Box className="h-3 w-3" />
              3D Sim
            </span>
          )}
        </div>

        {/* Save button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleSave(recipe.id);
          }}
          aria-label={isSaved ? 'Unsave recipe' : 'Save recipe'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur-sm transition ${
            isSaved
              ? 'bg-caramel text-white'
              : 'bg-white/90 text-espresso hover:bg-white'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-cream px-2.5 py-1 font-semibold text-coffee">
            {category?.name || 'Culinary'}
          </span>
          <span className="flex items-center gap-1 font-semibold text-espresso">
            <Star className="h-3.5 w-3.5 fill-caramel text-caramel" />
            {recipe.rating}
          </span>
        </div>

        <Link to={`/recipe/${recipe.id}`} className="group-hover:text-caramel-dark">
          <h3 className="font-display text-lg font-bold leading-snug text-espresso transition-colors">
            {recipe.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-coffee/90">
          {recipe.description}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-espresso/10 pt-3.5 text-xs text-coffee">
          <Link
            to={`/creator/${author?.id || 'user-luhmea-official'}`}
            className="flex items-center gap-2 hover:text-espresso"
          >
            <UserAvatar user={author} size="xs" />
            <span className="truncate font-medium">
              {recipe.isOfficial ? 'Luhmea Studio' : author?.displayName || 'Creator'}
            </span>
            {!recipe.isOfficial && <VerifiedBadge user={author} className="h-3.5 w-3.5" />}
          </Link>

          <div className="flex items-center gap-2.5 font-medium">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-caramel-dark" />
              {recipe.prepTime + (recipe.cookTime || 0)}m
            </span>
            <span className="rounded-md bg-cream-dark px-2 py-0.5 text-[11px] font-semibold text-espresso">
              {recipe.difficulty}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
