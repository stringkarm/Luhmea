import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Box,
  CheckCircle2,
  ChefHat,
  Hand,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const Kitchen3DCanvas = lazy(() => import('../components/Kitchen3DCanvas'));

const INITIAL_SIM_STATE = {
  liquidLevel: 0,
  liquidColor: '#FAF6EE',
  hasIce: false,
  hasBoba: false,
  foamTop: false,
  garnish: null,
  isPouring: false,
  pourColor: '#8B5E3C',
  isStirring: false,
  heatLevel: 0,
  panItems: [],
  cookedState: 'raw',
};

export default function SimulatorPage() {
  const { recipeId } = useParams();
  const navigate = useNavigate();
  const { recipes, markRecipeCompleted } = useApp();

  const simRecipes = useMemo(() => recipes.filter((r) => r.has3DSimulation && r.simulationConfig), [recipes]);
  const activeRecipe = useMemo(
    () => simRecipes.find((r) => r.id === recipeId) || simRecipes[0],
    [simRecipes, recipeId]
  );

  const config = activeRecipe?.simulationConfig;
  const steps = config?.steps || [];

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [simState, setSimState] = useState(INITIAL_SIM_STATE);
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [selectedUtensil, setSelectedUtensil] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [simplifiedMode, setSimplifiedMode] = useState(false);

  const resetSimulation = () => {
    setCurrentStepIdx(0);
    setSimState(INITIAL_SIM_STATE);
    setSelectedIngredient(null);
    setSelectedUtensil(null);
    setFeedback(null);
    setIsCompleted(false);
  };

  useEffect(() => {
    resetSimulation();
  }, [activeRecipe?.id]);

  if (!activeRecipe || !config) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-espresso">No 3D recipes available</h1>
        <Link to="/explore" className="mt-4 inline-block text-sm font-semibold text-caramel-dark underline">
          Explore Recipes
        </Link>
      </div>
    );
  }

  const currentStep = steps[currentStepIdx];

  const applyStepVisuals = (step, ingObj) => {
    const ve = step.visualEffect || {};
    const isPour = step.requiredAction === 'pour';
    const isStir = step.requiredAction === 'stir';

    setSimState((prev) => ({
      ...prev,
      liquidLevel: ve.liquidLevel !== undefined ? ve.liquidLevel : prev.liquidLevel,
      liquidColor: ve.liquidColor || prev.liquidColor,
      hasIce: ve.addIce ? true : prev.hasIce,
      hasBoba: ve.addBoba ? true : prev.hasBoba,
      foamTop: ve.foamTop ? true : prev.foamTop,
      garnish: ve.garnish || prev.garnish,
      heatLevel: ve.heatLevel !== undefined ? ve.heatLevel : prev.heatLevel,
      panItems: ve.panItems ? Array.from(new Set([...prev.panItems, ...ve.panItems])) : prev.panItems,
      cookedState: ve.cookedState || prev.cookedState,
      isPouring: isPour,
      pourColor: ingObj?.color || ve.liquidColor || prev.pourColor,
      isStirring: isStir || Boolean(ve.stirAnimation),
    }));

    setTimeout(() => {
      setSimState((prev) => ({ ...prev, isPouring: false, isStirring: false }));
    }, 1100);
  };

  const attemptAction = (ingredientId, utensilId) => {
    if (isCompleted || !currentStep) return;

    const ingMatch = !currentStep.requiredIngredientId || ingredientId === currentStep.requiredIngredientId;
    const utMatch = !currentStep.requiredUtensilId || utensilId === currentStep.requiredUtensilId;

    const reqIngName =
      config.availableIngredients.find((i) => i.id === currentStep.requiredIngredientId)?.name || 'the required ingredient';
    const reqUtName =
      config.availableUtensils.find((u) => u.id === currentStep.requiredUtensilId)?.name || 'the required utensil';

    if (!ingMatch || !utMatch) {
      setFeedback({
        type: 'error',
        message: `Not quite! For Step ${currentStep.stepNumber}, select "${reqIngName}" and use "${reqUtName}".`,
      });
      return;
    }

    const ingObj = config.availableIngredients.find((i) => i.id === ingredientId);
    applyStepVisuals(currentStep, ingObj);

    setFeedback({
      type: 'success',
      message: `Great job! Step ${currentStep.stepNumber} completed.`,
    });

    if (currentStepIdx + 1 >= steps.length) {
      setIsCompleted(true);
      markRecipeCompleted(activeRecipe.id, true);
    } else {
      setCurrentStepIdx((i) => i + 1);
      setSelectedIngredient(null);
      setSelectedUtensil(null);
    }
  };

  const handleDropOnCanvas = (e) => {
    e.preventDefault();
    const droppedIng = e.dataTransfer.getData('text/ingredient');
    const droppedUt = e.dataTransfer.getData('text/utensil');

    const ingToUse = droppedIng || selectedIngredient;
    const utToUse = droppedUt || selectedUtensil || currentStep?.requiredUtensilId;

    if (droppedIng) setSelectedIngredient(droppedIng);
    if (droppedUt) setSelectedUtensil(droppedUt);

    if (ingToUse && utToUse) {
      attemptAction(ingToUse, utToUse);
    } else {
      setFeedback({
        type: 'error',
        message: 'Select or drag both an ingredient and a utensil onto the station.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-espresso/10 bg-white px-5 py-4 shadow-soft">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-espresso text-caramel-light">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-caramel-dark">
              Interactive 3D Kitchen
            </p>
            <h1 className="font-display text-xl font-bold text-espresso">{activeRecipe.title}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeRecipe.id}
            onChange={(e) => navigate(`/simulator/${e.target.value}`)}
            className="rounded-full border border-espresso/15 bg-cream px-4 py-2 text-xs font-semibold text-espresso outline-none"
          >
            {simRecipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} ({r.isOfficial ? 'Official' : 'Community'})
              </option>
            ))}
          </select>

          <button
            onClick={() => setSimplifiedMode(!simplifiedMode)}
            className="rounded-full border border-espresso/15 bg-white px-4 py-2 text-xs font-semibold text-espresso hover:bg-cream"
          >
            {simplifiedMode ? 'Switch to 3D View' : 'Simplified Mode'}
          </button>

          <button
            onClick={resetSimulation}
            className="inline-flex items-center gap-1.5 rounded-full bg-cream-dark px-4 py-2 text-xs font-semibold text-espresso hover:bg-caramel/20"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: 3D Viewport */}
        <div className="lg:col-span-8">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropOnCanvas}
            className="relative h-[430px] overflow-hidden rounded-[2rem] border border-espresso/15 bg-[#F3ECE0] shadow-card sm:h-[520px]"
          >
            {simplifiedMode ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <ChefHat className="h-14 w-14 text-caramel-dark" />
                <h2 className="mt-3 font-display text-2xl font-bold text-espresso">
                  Simplified Kitchen Mode
                </h2>
                <p className="mt-2 max-w-md text-sm text-coffee">
                  Optimized for low-power devices. Follow the guided steps on the right and click
                  &ldquo;Apply Selected Action&rdquo; to progress through the recipe.
                </p>
                <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-sm">
                  <span className="text-xs font-semibold text-coffee">Progress:</span>
                  <span className="font-display text-lg font-bold text-espresso">
                    {isCompleted ? steps.length : currentStepIdx} / {steps.length} steps
                  </span>
                </div>
              </div>
            ) : (
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-sm font-semibold text-coffee">
                    Loading 3D Kitchen Environment...
                  </div>
                }
              >
                <Kitchen3DCanvas
                  station={config.station}
                  simState={simState}
                  onContainerClick={() => {
                    if (selectedIngredient && selectedUtensil) {
                      attemptAction(selectedIngredient, selectedUtensil);
                    }
                  }}
                />
              </Suspense>
            )}

            {/* Overlay Controls Hint */}
            <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold text-espresso backdrop-blur-sm">
              Drag & drop ingredients here • Orbit & zoom with mouse/touch
            </div>

            {/* Feedback Banner */}
            {feedback && (
              <div
                className={`absolute bottom-4 left-4 right-4 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-card backdrop-blur-md ${
                  feedback.type === 'error'
                    ? 'border border-amber-300 bg-amber-50/95 text-amber-950'
                    : 'border border-sage-dark/30 bg-white/95 text-espresso'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-dark" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>

          {/* Ingredient & Utensil Tray */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {/* Ingredients */}
            <div className="rounded-3xl border border-espresso/10 bg-white p-4 shadow-soft">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-coffee">
                <Hand className="h-3.5 w-3.5 text-caramel-dark" /> 1. Select or Drag Ingredient
              </p>
              <div className="flex flex-wrap gap-2">
                {config.availableIngredients.map((ing) => {
                  const active = selectedIngredient === ing.id;
                  return (
                    <button
                      key={ing.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/ingredient', ing.id);
                        setSelectedIngredient(ing.id);
                      }}
                      onClick={() => setSelectedIngredient(ing.id)}
                      className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-espresso bg-espresso text-cream shadow-sm'
                          : 'border-espresso/15 bg-cream-light text-espresso hover:border-caramel'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: ing.color }}
                      />
                      <span>{ing.name}</span>
                      <span className="opacity-70">({ing.amountLabel})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Utensils */}
            <div className="rounded-3xl border border-espresso/10 bg-white p-4 shadow-soft">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-coffee">
                <Utensils className="h-3.5 w-3.5 text-caramel-dark" /> 2. Choose Utensil & Apply
              </p>
              <div className="flex flex-wrap gap-2">
                {config.availableUtensils.map((ut) => {
                  const active = selectedUtensil === ut.id;
                  return (
                    <button
                      key={ut.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/utensil', ut.id);
                        setSelectedUtensil(ut.id);
                      }}
                      onClick={() => setSelectedUtensil(ut.id)}
                      className={`rounded-2xl border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-caramel bg-caramel text-white shadow-sm'
                          : 'border-espresso/15 bg-cream-light text-espresso hover:border-caramel'
                      }`}
                    >
                      {ut.name}
                    </button>
                  );
                })}
              </div>

              <button
                disabled={isCompleted || !selectedIngredient || !selectedUtensil}
                onClick={() => attemptAction(selectedIngredient, selectedUtensil)}
                className="mt-3 w-full rounded-2xl bg-espresso py-2.5 text-xs font-semibold text-cream transition hover:bg-espresso-light disabled:opacity-40"
              >
                Apply Selected Action
              </button>
            </div>
          </div>
        </div>

        {/* Right: Guided Learning Panel */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                Guided Step
              </span>
              <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-espresso">
                {isCompleted ? steps.length : currentStepIdx + 1} / {steps.length}
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-cream-dark">
              <div
                className="h-full rounded-full bg-sage-dark transition-all duration-300"
                style={{
                  width: `${
                    isCompleted
                      ? 100
                      : steps.length
                      ? (currentStepIdx / steps.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            {isCompleted ? (
              <div className="mt-6 rounded-2xl bg-sage/20 p-5 text-center">
                <Sparkles className="mx-auto h-10 w-10 text-sage-dark" />
                <h2 className="mt-2 font-display text-2xl font-bold text-espresso">
                  Masterfully Made!
                </h2>
                <p className="mt-1 text-xs text-coffee">
                  You completed all steps for {activeRecipe.title}. Your progress has been recorded in My Kitchen.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={resetSimulation}
                    className="rounded-full bg-espresso py-2.5 text-xs font-semibold text-cream"
                  >
                    Cook Again
                  </button>
                  <Link
                    to="/my-kitchen"
                    className="rounded-full border border-espresso/20 bg-white py-2.5 text-xs font-semibold text-espresso"
                  >
                    View My Achievements
                  </Link>
                </div>
              </div>
            ) : (
              currentStep && (
                <div className="mt-5 space-y-4">
                  <h2 className="font-display text-xl font-bold text-espresso">
                    Step {currentStep.stepNumber}: {currentStep.instruction}
                  </h2>

                  <div className="space-y-2 rounded-2xl bg-cream-light p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-coffee">Ingredient:</span>
                      <span className="font-bold text-espresso">
                        {config.availableIngredients.find((i) => i.id === currentStep.requiredIngredientId)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-coffee">Quantity:</span>
                      <span className="font-bold text-espresso">{currentStep.quantity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-coffee">Utensil:</span>
                      <span className="font-bold text-espresso">
                        {config.availableUtensils.find((u) => u.id === currentStep.requiredUtensilId)?.name}
                      </span>
                    </div>
                  </div>

                  {currentStep.tip && (
                    <div className="flex items-start gap-2.5 rounded-2xl bg-caramel/10 p-3.5 text-xs text-espresso">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-caramel-dark" />
                      <p>{currentStep.tip}</p>
                    </div>
                  )}
                </div>
              )
            )}

            {/* Checklist of steps */}
            <div className="mt-6 space-y-2 border-t border-espresso/10 pt-4">
              {steps.map((s, idx) => {
                const done = isCompleted || idx < currentStepIdx;
                const active = !isCompleted && idx === currentStepIdx;
                return (
                  <div
                    key={s.stepNumber}
                    className={`flex items-start gap-2.5 rounded-xl p-2 text-xs ${
                      active ? 'bg-cream font-semibold text-espresso' : done ? 'text-sage-dark' : 'text-coffee/60'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        done
                          ? 'bg-sage-dark text-white'
                          : active
                          ? 'bg-espresso text-cream'
                          : 'bg-cream-dark text-coffee'
                      }`}
                    >
                      {done ? '✓' : s.stepNumber}
                    </span>
                    <span className={done ? 'line-through opacity-80' : ''}>{s.instruction}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
