import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  Box,
  CheckCircle2,
  Clock,
  Edit3,
  Flag,
  Heart,
  Share2,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  Users,
  Utensils,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import UserAvatar from '../components/UserAvatar';
import VerifiedBadge from '../components/VerifiedBadge';

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    recipes,
    categories,
    users,
    comments,
    currentUser,
    savedByUser,
    toggleLike,
    toggleSave,
    toggleFollow,
    addComment,
    rateRecipe,
    markRecipeViewed,
    markRecipeCompleted,
    deleteRecipe,
    submitReport,
    showToast,
  } = useApp();

  const recipe = recipes.find((r) => r.id === id);
  const [commentText, setCommentText] = useState('');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate content');

  useEffect(() => {
    if (recipe) markRecipeViewed(recipe.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipe?.id]);

  if (!recipe) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-espresso">Recipe not found</h1>
        <Link to="/explore" className="mt-4 inline-block text-sm font-semibold text-caramel-dark underline">
          Back to Recipe Explorer
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === recipe.categoryId);
  const author = users.find((u) => u.id === recipe.authorId);
  const isSaved = currentUser ? (savedByUser[currentUser.id] || []).includes(recipe.id) : false;
  const isLiked = currentUser ? recipe.likes.includes(currentUser.id) : false;
  const isFollowing = currentUser && author ? currentUser.following.includes(author.id) : false;
  const isOwner = currentUser && author && currentUser.id === author.id;

  const recipeComments = comments.filter((c) => c.recipeId === recipe.id && !c.isHidden);

  // Unified steps whether from simulationConfig or standard steps
  const steps = recipe.has3DSimulation && recipe.simulationConfig?.steps
    ? recipe.simulationConfig.steps.map((s) => ({
        stepNumber: s.stepNumber,
        instruction: s.instruction,
        requiredIngredient:
          recipe.simulationConfig.availableIngredients.find((i) => i.id === s.requiredIngredientId)?.name || '',
        requiredQuantity: s.quantity,
        requiredUtensil:
          recipe.simulationConfig.availableUtensils.find((u) => u.id === s.requiredUtensilId)?.name || '',
        tip: s.tip,
      }))
    : recipe.steps || [];

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Recipe link copied to clipboard!');
  };

  const handleDelete = () => {
    deleteRecipe(recipe.id);
    navigate('/explore');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-coffee hover:text-espresso">
        ← Back to Explore
      </Link>

      {/* Header Grid */}
      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[2rem] border border-espresso/10 bg-white shadow-card">
            <img
              src={recipe.coverImage}
              alt={recipe.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-caramel/15 px-3 py-1 text-xs font-bold text-caramel-dark">
                {category?.name || 'Recipe'}
              </span>
              <span className="rounded-full bg-espresso/10 px-3 py-1 text-xs font-semibold text-espresso">
                {recipe.difficulty}
              </span>
              {recipe.isOfficial ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-espresso px-3 py-1 text-xs font-semibold text-cream">
                  <Sparkles className="h-3 w-3 text-caramel-light" /> Official Learning Recipe
                </span>
              ) : (
                <span className="rounded-full bg-sage/25 px-3 py-1 text-xs font-semibold text-espresso">
                  Community Recipe
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold text-espresso sm:text-4xl">
              {recipe.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-coffee sm:text-base">
              {recipe.description}
            </p>

            {/* Creator Bar */}
            {author && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-espresso/10 bg-white p-3.5">
                <Link to={`/creator/${author.id}`} className="flex items-center gap-3">
                  <UserAvatar user={author} size="md" />
                  <div>
                    <p className="flex items-center gap-1 text-sm font-bold text-espresso">{author.displayName} <VerifiedBadge user={author} className="h-3.5 w-3.5" /></p>
                    <p className="text-xs text-coffee">@{author.username}</p>
                  </div>
                </Link>
                {!isOwner && (
                  <button
                    onClick={() => toggleFollow(author.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      isFollowing
                        ? 'border border-espresso/20 bg-cream text-espresso'
                        : 'bg-espresso text-cream hover:bg-espresso-light'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow Creator'}
                  </button>
                )}
              </div>
            )}

            {/* Quick Stats */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
                <Clock className="mx-auto h-4 w-4 text-caramel-dark" />
                <p className="mt-1 text-sm font-bold text-espresso">{recipe.prepTime + (recipe.cookTime || 0)} min</p>
                <p className="text-[11px] text-coffee">Total Time</p>
              </div>
              <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
                <Users className="mx-auto h-4 w-4 text-caramel-dark" />
                <p className="mt-1 text-sm font-bold text-espresso">{recipe.servings} serving(s)</p>
                <p className="text-[11px] text-coffee">{recipe.estimatedCost || 'Budget friendly'}</p>
              </div>
              <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
                <Star className="mx-auto h-4 w-4 fill-caramel text-caramel" />
                <p className="mt-1 text-sm font-bold text-espresso">{recipe.rating} ({recipe.ratingCount})</p>
                <p className="text-[11px] text-coffee">Avg Rating</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {recipe.has3DSimulation && (
              <Link
                to={`/simulator/${recipe.id}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-semibold text-cream shadow-card transition hover:bg-espresso-light"
              >
                <Box className="h-4 w-4 text-caramel-light" />
                Try This Recipe in 3D
              </Link>
            )}
            <button
              onClick={() => toggleLike(recipe.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-sm font-semibold transition ${
                isLiked
                  ? 'border-rose-300 bg-rose-50 text-rose-600'
                  : 'border-espresso/15 bg-white text-espresso hover:bg-cream'
              }`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
              {recipe.likes.length}
            </button>
            <button
              onClick={() => toggleSave(recipe.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-sm font-semibold transition ${
                isSaved
                  ? 'border-caramel bg-caramel text-white'
                  : 'border-espresso/15 bg-white text-espresso hover:bg-cream'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              onClick={handleShare}
              title="Share link"
              className="rounded-full border border-espresso/15 bg-white p-3 text-espresso hover:bg-cream"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setReportOpen(true)}
              title="Report recipe"
              className="rounded-full border border-espresso/15 bg-white p-3 text-coffee hover:text-rose-600"
            >
              <Flag className="h-4 w-4" />
            </button>
            {isOwner && (
              <>
                <Link
                  to={`/edit/${recipe.id}`}
                  title="Edit my recipe"
                  className="rounded-full border border-espresso/15 bg-white p-3 text-espresso hover:bg-cream"
                >
                  <Edit3 className="h-4 w-4" />
                </Link>
                <button
                  onClick={handleDelete}
                  title="Delete my recipe"
                  className="rounded-full border border-rose-200 bg-rose-50 p-3 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Allergens & Food Safety */}
      {(recipe.allergens?.length > 0 || recipe.foodSafetyNote) && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {recipe.allergens?.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50/80 p-4 text-sm text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">Allergen Notice</p>
                <p className="mt-0.5 text-xs">Contains: {recipe.allergens.join(', ')}</p>
              </div>
            </div>
          )}
          {recipe.foodSafetyNote && (
            <div className="flex items-start gap-3 rounded-2xl border border-sage-dark/30 bg-sage/15 p-4 text-sm text-espresso">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-sage-dark" />
              <div>
                <p className="font-bold">Food Safety Reminder</p>
                <p className="mt-0.5 text-xs text-coffee">{recipe.foodSafetyNote}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ingredients, Equipment & Guided Instructions */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft">
            <h2 className="font-display text-xl font-bold text-espresso">Ingredients</h2>
            <ul className="mt-4 space-y-2.5">
              {recipe.ingredients?.map((ing, i) => (
                <li key={i} className="flex items-center justify-between border-b border-espresso/5 pb-2 text-sm">
                  <span className="font-medium text-espresso">{ing.name}</span>
                  <span className="rounded-lg bg-cream px-2.5 py-0.5 text-xs font-semibold text-coffee">
                    {ing.quantity}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {recipe.equipment?.length > 0 && (
            <div className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-espresso">
                <Utensils className="h-5 w-5 text-caramel-dark" /> Equipment
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {recipe.equipment.map((eq, i) => (
                  <span key={i} className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-espresso">
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}

          {recipe.nutrition && (
            <div className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft">
              <h2 className="font-display text-xl font-bold text-espresso">Nutrition (per serving)</h2>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-cream p-2">
                  <p className="text-sm font-bold text-espresso">{recipe.nutrition.calories}</p>
                  <p className="text-[10px] text-coffee">kcal</p>
                </div>
                <div className="rounded-xl bg-cream p-2">
                  <p className="text-sm font-bold text-espresso">{recipe.nutrition.protein}</p>
                  <p className="text-[10px] text-coffee">Protein</p>
                </div>
                <div className="rounded-xl bg-cream p-2">
                  <p className="text-sm font-bold text-espresso">{recipe.nutrition.carbs}</p>
                  <p className="text-[10px] text-coffee">Carbs</p>
                </div>
                <div className="rounded-xl bg-cream p-2">
                  <p className="text-sm font-bold text-espresso">{recipe.nutrition.fat}</p>
                  <p className="text-[10px] text-coffee">Fat</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Standard Step-by-Step Learning Mode (accessible without 3D) */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                  Guided Reading Mode
                </span>
                <h2 className="font-display text-2xl font-bold text-espresso">
                  Step-by-Step Instructions
                </h2>
              </div>
              <span className="rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-espresso">
                Step {activeStepIdx + 1} of {steps.length}
              </span>
            </div>

            {/* Progress bar */}
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-cream-dark">
              <div
                className="h-full rounded-full bg-caramel transition-all duration-300"
                style={{ width: `${steps.length ? ((activeStepIdx + 1) / steps.length) * 100 : 0}%` }}
              />
            </div>

            {steps[activeStepIdx] && (
              <div className="mt-6 rounded-2xl border border-espresso/10 bg-cream-light p-5">
                <p className="text-base font-semibold leading-relaxed text-espresso">
                  {steps[activeStepIdx].instruction}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  {steps[activeStepIdx].requiredIngredient && (
                    <span className="rounded-full bg-white px-3 py-1 font-semibold text-espresso shadow-sm">
                      Ingredient: {steps[activeStepIdx].requiredIngredient}
                    </span>
                  )}
                  {steps[activeStepIdx].requiredQuantity && (
                    <span className="rounded-full bg-white px-3 py-1 font-semibold text-coffee shadow-sm">
                      Qty: {steps[activeStepIdx].requiredQuantity}
                    </span>
                  )}
                  {steps[activeStepIdx].requiredUtensil && (
                    <span className="rounded-full bg-white px-3 py-1 font-semibold text-sage-dark shadow-sm">
                      Utensil: {steps[activeStepIdx].requiredUtensil}
                    </span>
                  )}
                </div>
                {steps[activeStepIdx].tip && (
                  <p className="mt-4 rounded-xl bg-caramel/10 p-3 text-xs text-espresso">
                    <span className="font-bold">Chef Tip:</span> {steps[activeStepIdx].tip}
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex items-center justify-between">
              <button
                disabled={activeStepIdx === 0}
                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-espresso/15 px-4 py-2 text-xs font-semibold text-espresso disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>

              {activeStepIdx < steps.length - 1 ? (
                <button
                  onClick={() => setActiveStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                  className="inline-flex items-center gap-1 rounded-full bg-espresso px-5 py-2 text-xs font-semibold text-cream"
                >
                  Next Step <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => markRecipeCompleted(recipe.id, false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sage-dark px-5 py-2 text-xs font-semibold text-white"
                >
                  <CheckCircle2 className="h-4 w-4" /> Mark Recipe Completed
                </button>
              )}
            </div>

            {/* All steps overview */}
            <div className="mt-6 space-y-2 border-t border-espresso/10 pt-5">
              {steps.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveStepIdx(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-left text-xs transition ${
                    idx === activeStepIdx ? 'bg-cream font-semibold text-espresso' : 'text-coffee hover:bg-cream/50'
                  }`}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-espresso/10 font-bold text-espresso">
                    {s.stepNumber}
                  </span>
                  <span>{s.instruction}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Rating & Comments */}
          <div className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-espresso/10 pb-5">
              <div>
                <h3 className="font-display text-xl font-bold text-espresso">Rate & Discuss</h3>
                <p className="text-xs text-coffee">Share how your dish or drink turned out.</p>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => rateRecipe(recipe.id, star)}
                    className="rounded-lg p-1 text-caramel transition hover:scale-110"
                    title={`Rate ${star} stars`}
                  >
                    <Star className="h-5 w-5 fill-caramel/30 hover:fill-caramel" />
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addComment(recipe.id, commentText);
                setCommentText('');
              }}
              className="mt-5 flex gap-2.5"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment or tip..."
                className="flex-1 rounded-2xl border border-espresso/15 bg-cream-light px-4 py-2.5 text-sm outline-none focus:border-caramel"
              />
              <button
                type="submit"
                className="rounded-2xl bg-espresso px-5 py-2.5 text-sm font-semibold text-cream hover:bg-espresso-light"
              >
                Post
              </button>
            </form>

            <div className="mt-5 space-y-3">
              {recipeComments.length === 0 ? (
                <p className="text-xs text-coffee">No comments yet. Be the first to share!</p>
              ) : (
                recipeComments.map((c) => {
                  const commenter = users.find((u) => u.id === c.userId);
                  return (
                    <div key={c.id} className="flex items-start gap-3 rounded-2xl bg-cream-light p-3.5">
                      <UserAvatar user={commenter} size="sm" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-espresso">{commenter?.displayName || 'User'}</p>
                          <span className="text-[10px] text-coffee">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-espresso/90">{c.body}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-deep/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-cream p-6 shadow-elevated">
            <h3 className="font-display text-xl font-bold text-espresso">Report Recipe</h3>
            <p className="mt-1 text-xs text-coffee">Help keep Luhmea safe and accurate.</p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="mt-4 w-full rounded-2xl border border-espresso/15 bg-white px-3.5 py-2.5 text-sm"
            >
              <option>Inappropriate content</option>
              <option>Unsafe food handling advice</option>
              <option>Missing allergen warning</option>
              <option>Spam or misleading recipe</option>
            </select>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setReportOpen(false)}
                className="rounded-full px-4 py-2 text-xs font-semibold text-coffee"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  submitReport({ targetType: 'recipe', targetId: recipe.id, reason: reportReason });
                  setReportOpen(false);
                }}
                className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
