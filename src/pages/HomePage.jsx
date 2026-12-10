import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Compass,
  PlusCircle,
  Sparkles,
  Coffee,
  Utensils,
  TrendingUp,
  Award,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import RecipeCard from '../components/RecipeCard';
import VerifiedBadge, { formatCount } from '../components/VerifiedBadge';

export default function HomePage() {
  const { recipes, categories, users } = useApp();

  const featuredRecipes = recipes.filter((r) => r.isFeatured).slice(0, 4);
  const beginnerRecipes = recipes.filter((r) => r.difficulty === 'Beginner').slice(0, 4);
  const communityRecipes = recipes.filter((r) => !r.isOfficial).slice(0, 4);
  const trendingCreators = users
    .filter((u) => u.id !== 'user-luhmea-official')
    .sort((a, b) => b.followerCount - a.followerCount)
    .slice(0, 4);

  const beverageCats = categories.filter((c) => c.group === 'beverage').slice(0, 6);
  const foodCats = categories.filter((c) => c.group === 'food').slice(0, 6);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/40 pt-10 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-caramel/30 bg-white px-4 py-1.5 text-xs font-semibold text-coffee shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-caramel" />
              Interactive 3D Cooking & Barista Learning Platform
            </span>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-espresso sm:text-5xl lg:text-6xl">
              Your Virtual Kitchen Starts Here.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-coffee sm:text-lg">
              Discover recipes, master your favorite drinks, and learn to cook through interactive 3D
              simulations. <span className="font-semibold text-espresso">Learn it. Make it. Share it.</span>
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/simulator"
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-semibold text-cream shadow-card transition hover:bg-espresso-light"
              >
                <Box className="h-4 w-4 text-caramel-light" />
                Start Cooking in 3D
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-white px-6 py-3.5 text-sm font-semibold text-espresso shadow-soft transition hover:border-caramel hover:bg-cream-light"
              >
                <Compass className="h-4 w-4 text-caramel-dark" />
                Explore Recipes
              </Link>
              <Link
                to="/publish"
                className="inline-flex items-center gap-2 rounded-full bg-caramel/15 px-5 py-3.5 text-sm font-semibold text-caramel-dark transition hover:bg-caramel/25"
              >
                <PlusCircle className="h-4 w-4" />
                Share Your Recipe
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-espresso/10 pt-6 sm:max-w-md">
              <div>
                <p className="font-display text-2xl font-bold text-espresso">{recipes.length}+</p>
                <p className="text-xs font-medium text-coffee">Curated & Community Recipes</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-espresso">{categories.length}</p>
                <p className="text-xs font-medium text-coffee">Food & Drink Categories</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-espresso">3D</p>
                <p className="text-xs font-medium text-coffee">Guided Simulations</p>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="relative lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-white p-3 shadow-elevated">
              <img
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80"
                alt="Luhmea café kitchen workspace"
                className="aspect-[4/4.3] w-full rounded-[1.5rem] object-cover"
              />
              <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/40 bg-espresso/90 p-4 text-cream backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-caramel-light">
                      Interactive Lesson Ready
                    </p>
                    <p className="font-display text-lg font-bold">Iced Caramel Macchiato</p>
                  </div>
                  <Link
                    to="/simulator/iced-caramel-macchiato"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-caramel text-white transition hover:scale-105"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Navigation */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-espresso">Browse by Category</h2>
            <p className="mt-1 text-sm text-coffee">
              From espresso bars and milk teas to Filipino classics and quick student meals.
            </p>
          </div>
          <Link to="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-caramel-dark hover:underline">
            View all {categories.length} categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {/* Beverages */}
          <div className="rounded-3xl border border-white/60 bg-white/65 p-6 shadow-soft backdrop-blur-xl">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-caramel/15 text-caramel-dark">
                <Coffee className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-espresso">Beverage Bar</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {beverageCats.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/explore?category=${cat.id}`}
                  className="rounded-full border border-espresso/10 bg-cream px-3.5 py-2 text-xs font-semibold text-espresso transition hover:border-caramel hover:bg-caramel/10"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Food */}
          <div className="rounded-3xl border border-white/60 bg-white/65 p-6 shadow-soft backdrop-blur-xl">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage/25 text-sage-dark">
                <Utensils className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-espresso">Home Kitchen</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {foodCats.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/explore?category=${cat.id}`}
                  className="rounded-full border border-espresso/10 bg-cream px-3.5 py-2 text-xs font-semibold text-espresso transition hover:border-sage-dark hover:bg-sage/15"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Food & Beverages */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">Handpicked</span>
            <h2 className="mt-1 font-display text-3xl font-bold text-espresso">Featured Food & Beverages</h2>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-caramel-dark hover:underline">
            Explore library →
          </Link>
        </div>
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* Beginner-Friendly Recommendations */}
      <section className="bg-cream-dark/50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sage-dark">
                <Award className="h-4 w-4" /> Great First Lessons
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-espresso">Beginner-Friendly Picks</h2>
            </div>
            <Link to="/explore?difficulty=Beginner" className="text-sm font-semibold text-espresso hover:underline">
              See all beginner recipes →
            </Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {beginnerRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </div>
      </section>

      {/* Community Recipes & Trending Creators */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-caramel-dark">
              <TrendingUp className="h-4 w-4" /> Community Kitchen
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-espresso">Recent Community Creations</h2>
          </div>
          <Link to="/community" className="text-sm font-semibold text-caramel-dark hover:underline">
            Visit Community →
          </Link>
        </div>
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {communityRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>

        {/* Trending Creators */}
        <div className="mt-16">
          <h3 className="font-display text-2xl font-bold text-espresso">Trending Recipe Creators</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trendingCreators.map((creator) => (
              <Link
                key={creator.id}
                to={`/creator/${creator.id}`}
                className="flex items-center gap-4 rounded-3xl border border-espresso/10 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-caramel"
              >
                <img
                  src={creator.avatar}
                  alt={creator.displayName}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate font-display text-base font-bold text-espresso">
                    <span className="truncate">{creator.displayName}</span>
                    <VerifiedBadge user={creator} />
                  </p>
                  <p className="truncate text-xs text-coffee">@{creator.username}</p>
                  <p className="mt-1 text-[11px] font-semibold text-caramel-dark">
                    {creator.specialties[0] || 'Creator'} • {formatCount(creator.followerCount)} followers
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
