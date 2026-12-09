import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PRESET_PHOTOS = [
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=900&q=80',
];

export default function PublishRecipePage() {
  const { categories, currentUser, setAuthModalOpen, publishRecipe, addCategory } = useApp();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'iced-coffee');
  const [newCatName, setNewCatName] = useState('');
  const [newCatGroup, setNewCatGroup] = useState('beverage');
  const [showNewCat, setShowNewCat] = useState(false);

  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState(PRESET_PHOTOS[0]);
  const [prepTime, setPrepTime] = useState(10);
  const [cookTime, setCookTime] = useState(5);
  const [servings, setServings] = useState(1);
  const [difficulty, setDifficulty] = useState('Beginner');
  const [estimatedCost, setEstimatedCost] = useState('$2.50');
  const [equipmentText, setEquipmentText] = useState('Tall Glass, Bar Spoon');
  const [allergensText, setAllergensText] = useState('');
  const [tipsText, setTipsText] = useState('Serve immediately while fresh.');
  const [videoUrl, setVideoUrl] = useState('');

  const [ingredients, setIngredients] = useState([
    { name: 'Cold Milk', quantity: '180 ml', allergen: true },
    { name: 'Espresso Shot', quantity: '60 ml', allergen: false },
  ]);

  const [steps, setSteps] = useState([
    { instruction: 'Add ice and pour cold milk into the glass.', requiredIngredient: 'Cold Milk', requiredQuantity: '180 ml', requiredUtensil: 'Pour Pitcher', tip: '' },
    { instruction: 'Pour espresso shot gently over the milk and stir.', requiredIngredient: 'Espresso Shot', requiredQuantity: '60 ml', requiredUtensil: 'Bar Spoon', tip: '' },
  ]);

  const [enable3D, setEnable3D] = useState(true);
  const [simContainer, setSimContainer] = useState('tall-glass'); // 'tall-glass' | 'skillet' | 'plate'
  const simStation = simContainer === 'tall-glass' ? 'beverage' : 'cooking';

  const handleAddCategory = () => {
    const created = addCategory({ name: newCatName, group: newCatGroup });
    if (created) {
      setCategoryId(created.id);
      setNewCatName('');
      setShowNewCat(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }

    let simulationConfig = null;
    if (enable3D) {
      const simIngredients = ingredients.map((ing, idx) => ({
        id: `ing-${idx}`,
        name: ing.name,
        color: simStation === 'beverage' ? (idx % 2 === 0 ? '#F3ECE0' : '#6F4229') : '#E8C458',
        type: ing.name.toLowerCase().includes('ice') ? 'ice' : 'liquid',
        amountLabel: ing.quantity,
      }));
      const simUtensils =
        simStation === 'beverage'
          ? [
              { id: 'pour-spout', name: 'Pour Pitcher', action: 'pour' },
              { id: 'bar-spoon', name: 'Bar Spoon', action: 'stir' },
            ]
          : [
              { id: 'pour-spout', name: 'Oil / Sauce Pitcher', action: 'pour' },
              { id: 'spatula', name: 'Wooden Spatula', action: 'stir' },
            ];

      simulationConfig = {
        station: simStation,
        container: simContainer,
        availableIngredients: simIngredients,
        availableUtensils: simUtensils,
        steps: steps.map((s, idx) => ({
          stepNumber: idx + 1,
          instruction: s.instruction,
          requiredAction: idx === steps.length - 1 ? 'stir' : 'pour',
          requiredIngredientId: `ing-${Math.min(idx, simIngredients.length - 1)}`,
          requiredUtensilId: idx === steps.length - 1 ? simUtensils[1].id : simUtensils[0].id,
          quantity: s.requiredQuantity || '1 portion',
          tip: s.tip || tipsText,
          visualEffect:
            simStation === 'beverage'
              ? {
                  liquidLevel: Math.min(0.88, 0.25 + idx * 0.25),
                  liquidColor: idx === 0 ? '#F5EFE2' : '#8B5E3C',
                  addIce: s.instruction.toLowerCase().includes('ice'),
                  stirAnimation: idx === steps.length - 1,
                  foamTop: idx === steps.length - 1,
                }
              : {
                  liquidLevel: 0.18,
                  liquidColor: '#E8C458',
                  heatLevel: simContainer === 'skillet' ? 2 : 0,
                  cookedState: idx === steps.length - 1 ? 'plated' : 'toasted',
                },
        })),
      };
    }

    const created = publishRecipe({
      title,
      categoryId,
      description,
      coverImage,
      prepTime: Number(prepTime),
      cookTime: Number(cookTime),
      servings: Number(servings),
      difficulty,
      estimatedCost,
      equipment: equipmentText.split(',').map((s) => s.trim()).filter(Boolean),
      allergens: allergensText.split(',').map((s) => s.trim()).filter(Boolean),
      tips: [tipsText].filter(Boolean),
      videoUrl: videoUrl.trim() || null,
      foodSafetyNote: 'Wash hands and use clean utensils before preparing.',
      ingredients,
      steps: steps.map((s, idx) => ({ ...s, stepNumber: idx + 1 })),
      has3DSimulation: enable3D,
      simulationConfig,
    });

    if (created) {
      navigate(`/recipe/${created.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-espresso/10 bg-white p-6 shadow-soft sm:p-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-caramel-dark">
          <Sparkles className="h-3.5 w-3.5" /> Community Publishing
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-espresso">Share Your Recipe</h1>
        <p className="mt-1 text-sm text-coffee">
          Publish your food or beverage specialty and optionally enable interactive 3D simulation steps.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Recipe Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Iced Spanish Latte"
                className="w-full rounded-2xl border border-espresso/15 bg-cream-light px-4 py-2.5 text-sm outline-none focus:border-caramel"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-coffee">Category *</label>
                <button
                  type="button"
                  onClick={() => setShowNewCat(!showNewCat)}
                  className="text-[11px] font-semibold text-caramel-dark hover:underline"
                >
                  + New Category
                </button>
              </div>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-2xl border border-espresso/15 bg-cream-light px-4 py-2.5 text-sm outline-none focus:border-caramel"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.group})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {showNewCat && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-cream p-3">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category name..."
                className="flex-1 rounded-xl border border-espresso/15 bg-white px-3 py-1.5 text-xs"
              />
              <select
                value={newCatGroup}
                onChange={(e) => setNewCatGroup(e.target.value)}
                className="rounded-xl border border-espresso/15 bg-white px-3 py-1.5 text-xs"
              >
                <option value="beverage">Beverage</option>
                <option value="food">Food</option>
              </select>
              <button
                type="button"
                onClick={handleAddCategory}
                className="rounded-xl bg-espresso px-4 py-1.5 text-xs font-semibold text-cream"
              >
                Add
              </button>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-coffee">Description *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the flavors, inspiration, and why beginners will love it..."
              className="w-full rounded-2xl border border-espresso/15 bg-cream-light px-4 py-2.5 text-sm outline-none focus:border-caramel"
            />
          </div>

          {/* Cover Photo */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-coffee">Cover Photo URL or Preset</label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full rounded-2xl border border-espresso/15 bg-cream-light px-4 py-2 text-xs outline-none"
            />
            <div className="mt-2 flex gap-2">
              {PRESET_PHOTOS.map((url, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setCoverImage(url)}
                  className={`h-14 w-20 overflow-hidden rounded-xl border-2 ${
                    coverImage === url ? 'border-caramel' : 'border-transparent'
                  }`}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Prep (min)</label>
              <input
                type="number"
                min="1"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Cook (min)</label>
              <input
                type="number"
                min="0"
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Servings</label>
              <input
                type="number"
                min="1"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Est. Cost</label>
              <input
                type="text"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-coffee">Ingredients</label>
              <button
                type="button"
                onClick={() => setIngredients([...ingredients, { name: '', quantity: '', allergen: false }])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-caramel-dark"
              >
                <Plus className="h-3.5 w-3.5" /> Add Ingredient
              </button>
            </div>
            <div className="space-y-2">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Ingredient name"
                    value={ing.name}
                    onChange={(e) => {
                      const next = [...ingredients];
                      next[idx].name = e.target.value;
                      setIngredients(next);
                    }}
                    className="flex-1 rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Quantity (e.g. 150 ml)"
                    value={ing.quantity}
                    onChange={(e) => {
                      const next = [...ingredients];
                      next[idx].quantity = e.target.value;
                      setIngredients(next);
                    }}
                    className="w-40 rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
                  />
                  {ingredients.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setIngredients(ingredients.filter((_, i) => i !== idx))}
                      className="rounded-xl p-2 text-coffee hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-coffee">Preparation Steps</label>
              <button
                type="button"
                onClick={() =>
                  setSteps([
                    ...steps,
                    { instruction: '', requiredIngredient: '', requiredQuantity: '', requiredUtensil: '', tip: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-caramel-dark"
              >
                <Plus className="h-3.5 w-3.5" /> Add Step
              </button>
            </div>
            <div className="space-y-2.5">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2 rounded-2xl bg-cream-light p-3">
                  <span className="mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-espresso text-xs font-bold text-cream">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Describe this preparation step..."
                    value={step.instruction}
                    onChange={(e) => {
                      const next = [...steps];
                      next[idx].instruction = e.target.value;
                      setSteps(next);
                    }}
                    className="flex-1 rounded-xl border border-espresso/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Tools, Allergens, Tips, Video */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Required Tools (comma separated)</label>
              <input
                type="text"
                value={equipmentText}
                onChange={(e) => setEquipmentText(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Allergens (optional)</label>
              <input
                type="text"
                value={allergensText}
                onChange={(e) => setAllergensText(e.target.value)}
                placeholder="e.g. Dairy, Nuts"
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Personal Tips</label>
              <input
                type="text"
                value={tipsText}
                onChange={(e) => setTipsText(e.target.value)}
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Optional Video Demo URL</label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-espresso/15 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* 3D Simulation Compatibility Selector */}
          <div className="rounded-2xl border border-sage-dark/30 bg-sage/15 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Box className="h-5 w-5 text-sage-dark" />
                <div>
                  <p className="text-sm font-bold text-espresso">Recipe Format</p>
                  <p className="text-xs text-coffee">
                    Choose whether this recipe includes the interactive 3D kitchen simulator or standard guided steps only.
                  </p>
                </div>
              </div>
              <div className="flex rounded-full bg-white/80 p-1">
                <button
                  type="button"
                  onClick={() => setEnable3D(true)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    enable3D ? 'bg-espresso text-cream' : 'text-coffee'
                  }`}
                >
                  Interactive 3D
                </button>
                <button
                  type="button"
                  onClick={() => setEnable3D(false)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    !enable3D ? 'bg-espresso text-cream' : 'text-coffee'
                  }`}
                >
                  Standard (No 3D)
                </button>
              </div>
            </div>

            {enable3D && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-sage-dark/20 pt-3">
                <span className="text-xs font-semibold text-espresso">3D Container:</span>
                <button
                  type="button"
                  onClick={() => setSimContainer('tall-glass')}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                    simContainer === 'tall-glass' ? 'bg-espresso text-cream' : 'bg-white text-espresso'
                  }`}
                >
                  Beverage Glass
                </button>
                <button
                  type="button"
                  onClick={() => setSimContainer('skillet')}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                    simContainer === 'skillet' ? 'bg-espresso text-cream' : 'bg-white text-espresso'
                  }`}
                >
                  Skillet & Burner
                </button>
                <button
                  type="button"
                  onClick={() => setSimContainer('plate')}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                    simContainer === 'plate' ? 'bg-espresso text-cream' : 'bg-white text-espresso'
                  }`}
                >
                  Serving Plate
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-espresso py-3.5 text-sm font-semibold text-cream shadow-card transition hover:bg-espresso-light"
          >
            Publish Recipe to Luhmea
          </button>
        </form>
      </div>
    </div>
  );
}
