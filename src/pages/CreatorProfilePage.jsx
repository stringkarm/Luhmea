import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Users, Award, Edit3, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SPECIALTY_OPTIONS } from '../data/categories';
import RecipeCard from '../components/RecipeCard';

export default function CreatorProfilePage() {
  const { id } = useParams();
  const { users, recipes, currentUser, toggleFollow, updateProfile } = useApp();
  const creator = users.find((u) => u.id === id);

  const [editing, setEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState(creator?.bio || '');
  const [specsDraft, setSpecsDraft] = useState(creator?.specialties || []);

  if (!creator) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-espresso">Creator not found</h1>
        <Link to="/community" className="mt-4 inline-block text-sm font-semibold text-caramel-dark underline">
          Back to Community
        </Link>
      </div>
    );
  }

  const creatorRecipes = recipes.filter((r) => r.authorId === creator.id);
  const totalLikes = creatorRecipes.reduce((acc, r) => acc + r.likes.length, 0);
  const featuredRecipe = recipes.find((r) => r.id === creator.featuredRecipeId) || creatorRecipes[0];
  const isOwnProfile = currentUser?.id === creator.id;
  const isFollowing = currentUser ? currentUser.following.includes(creator.id) : false;

  const saveEdit = () => {
    updateProfile({ bio: bioDraft, specialties: specsDraft });
    setEditing(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-espresso/10 bg-white p-6 shadow-soft sm:p-10">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <img
              src={creator.avatar}
              alt={creator.displayName}
              className="h-24 w-24 rounded-3xl object-cover shadow-soft"
            />
            <div>
              <h1 className="font-display text-3xl font-bold text-espresso">{creator.displayName}</h1>
              <p className="text-sm font-medium text-coffee">@{creator.username}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {creator.specialties.map((spec) => (
                  <span
                    key={spec}
                    className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-espresso"
                  >
                    <Award className="h-3 w-3 text-caramel-dark" /> {spec}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isOwnProfile ? (
              <button
                onClick={() => {
                  setBioDraft(creator.bio);
                  setSpecsDraft(creator.specialties);
                  setEditing(!editing);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-espresso/20 bg-cream px-5 py-2.5 text-xs font-semibold text-espresso"
              >
                <Edit3 className="h-3.5 w-3.5" /> {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            ) : (
              <button
                onClick={() => toggleFollow(creator.id)}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition ${
                  isFollowing
                    ? 'border border-espresso/20 bg-cream text-espresso'
                    : 'bg-espresso text-cream hover:bg-espresso-light'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        {editing ? (
          <div className="mt-6 space-y-4 rounded-2xl bg-cream-light p-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Bio</label>
              <textarea
                rows={2}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-white p-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-coffee">Specialties</label>
              <div className="flex flex-wrap gap-1.5">
                {SPECIALTY_OPTIONS.map((spec) => {
                  const active = specsDraft.includes(spec);
                  return (
                    <button
                      type="button"
                      key={spec}
                      onClick={() =>
                        setSpecsDraft((prev) =>
                          prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
                        )
                      }
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        active ? 'bg-espresso text-cream' : 'bg-white text-coffee'
                      }`}
                    >
                      {spec}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              onClick={saveEdit}
              className="inline-flex items-center gap-1.5 rounded-full bg-caramel px-5 py-2 text-xs font-semibold text-white"
            >
              <Check className="h-3.5 w-3.5" /> Save Changes
            </button>
          </div>
        ) : (
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-coffee">{creator.bio}</p>
        )}

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-espresso/10 pt-6 sm:max-w-lg">
          <div>
            <p className="font-display text-2xl font-bold text-espresso">{creatorRecipes.length}</p>
            <p className="text-xs text-coffee">Published Recipes</p>
          </div>
          <div>
            <p className="flex items-center gap-1 font-display text-2xl font-bold text-espresso">
              <Users className="h-4 w-4 text-caramel-dark" /> {creator.followers.length}
            </p>
            <p className="text-xs text-coffee">Followers ({creator.following.length} following)</p>
          </div>
          <div>
            <p className="flex items-center gap-1 font-display text-2xl font-bold text-espresso">
              <Heart className="h-4 w-4 text-rose-500" /> {totalLikes}
            </p>
            <p className="text-xs text-coffee">Total Likes</p>
          </div>
        </div>
      </div>

      {/* Featured Recipe */}
      {featuredRecipe && (
        <div className="mt-10">
          <h2 className="font-display text-2xl font-bold text-espresso">Featured Specialty</h2>
          <div className="mt-4 max-w-sm">
            <RecipeCard recipe={featuredRecipe} />
          </div>
        </div>
      )}

      {/* All Published */}
      <div className="mt-10">
        <h2 className="font-display text-2xl font-bold text-espresso">
          Published Recipes ({creatorRecipes.length})
        </h2>
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {creatorRecipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      </div>
    </div>
  );
}
