import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Box, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import RecipeCard from '../components/RecipeCard';

export default function RecipeExplorerPage() {
  const { recipes, categories } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState(searchParams.get('difficulty') || 'all');
  const [only3D, setOnly3D] = useState(false);
  const [sortBy, setSortBy] = useState('popular');

  const visibleCategories = useMemo(() => {
    if (groupFilter === 'all') return categories;
    return categories.filter((c) => c.group === groupFilter);
  }, [categories, groupFilter]);

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes
      .filter((r) => {
        if (only3D && !r.has3DSimulation) return false;
        if (difficultyFilter !== 'all' && r.difficulty !== difficultyFilter) return false;
        if (categoryFilter !== 'all' && r.categoryId !== categoryFilter) return false;
        if (groupFilter !== 'all') {
          const cat = categories.find((c) => c.id === r.categoryId);
          if (cat?.group !== groupFilter) return false;
        }
        if (q) {
          const matchTitle = r.title.toLowerCase().includes(q);
          const matchDesc = r.description.toLowerCase().includes(q);
          const matchIng = r.ingredients?.some((i) => i.name.toLowerCase().includes(q));
          return matchTitle || matchDesc || matchIng;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'fastest') return a.prepTime + (a.cookTime || 0) - (b.prepTime + (b.cookTime || 0));
        if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
        return b.likes.length - a.likes.length;
      });
  }, [recipes, categories, query, groupFilter, categoryFilter, difficultyFilter, only3D, sortBy]);

  const handleCategoryChange = (id) => {
    setCategoryFilter(id);
    if (id === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', id);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-caramel-dark">
            <Sparkles className="h-3.5 w-3.5" /> Recipe Library
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-espresso sm:text-4xl">
            Explore Food & Beverages
          </h1>
          <p className="mt-1 text-sm text-coffee">
            Search official 3D-ready lessons and community-shared specialties.
          </p>
        </div>
        <p className="text-sm font-semibold text-coffee">
          Showing <span className="text-espresso">{filteredRecipes.length}</span> recipes
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mt-7 rounded-3xl border border-white/60 bg-white/65 p-5 shadow-soft backdrop-blur-xl">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes or ingredients..."
              className="w-full rounded-2xl border border-espresso/15 bg-cream-light py-2.5 pl-10 pr-4 text-sm text-espresso outline-none focus:border-caramel"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={groupFilter}
              onChange={(e) => {
                setGroupFilter(e.target.value);
                setCategoryFilter('all');
              }}
              className="w-full rounded-2xl border border-espresso/15 bg-cream-light px-3.5 py-2.5 text-sm font-medium text-espresso outline-none focus:border-caramel"
            >
              <option value="all">All Types</option>
              <option value="beverage">Beverages</option>
              <option value="food">Food</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-2xl border border-espresso/15 bg-cream-light px-3.5 py-2.5 text-sm font-medium text-espresso outline-none focus:border-caramel"
            >
              <option value="all">All Categories ({visibleCategories.length})</option>
              {visibleCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-1/2 rounded-2xl border border-espresso/15 bg-cream-light px-3 py-2.5 text-sm font-medium text-espresso outline-none focus:border-caramel"
            >
              <option value="all">Any Level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-1/2 rounded-2xl border border-espresso/15 bg-cream-light px-3 py-2.5 text-sm font-medium text-espresso outline-none focus:border-caramel"
            >
              <option value="popular">Popular</option>
              <option value="rating">Top Rated</option>
              <option value="fastest">Fastest</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-espresso/10 pt-3.5">
          <div className="flex items-center gap-2 text-xs text-coffee">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Quick filters:</span>
            <button
              onClick={() => setOnly3D(!only3D)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition ${
                only3D
                  ? 'bg-sage-dark text-white'
                  : 'border border-espresso/15 bg-cream text-espresso hover:border-sage-dark'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              3D Simulation Ready
            </button>
          </div>

          {(query || groupFilter !== 'all' || categoryFilter !== 'all' || difficultyFilter !== 'all' || only3D) && (
            <button
              onClick={() => {
                setQuery('');
                setGroupFilter('all');
                handleCategoryChange('all');
                setDifficultyFilter('all');
                setOnly3D(false);
              }}
              className="text-xs font-semibold text-caramel-dark hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-espresso/20 bg-white/70 p-12 text-center">
          <p className="font-display text-xl font-bold text-espresso">No recipes match those filters</p>
          <p className="mt-1 text-sm text-coffee">Try clearing a filter or searching for another ingredient.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
