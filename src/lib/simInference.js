// Smart ingredient & step inference for 3D kitchen simulations

const COLOR_RULES = [
  { keys: ['blue curacao', 'blue curaçao', 'butterfly pea', 'blue syrup', 'blue raspberry', 'blue lagoon'], color: '#0EA5E9', clear: false },
  { keys: ['blue lemonade', 'blue'], color: '#0284C7', clear: false },
  { keys: ['lemonade', 'lemon juice', 'lemon', 'yuzu', 'pineapple', 'mango', 'turmeric', 'egg yolk', 'yolk'], color: '#FACC15', clear: false },
  { keys: ['lime', 'matcha', 'green tea', 'mint', 'scallion', 'green onion', 'parsley', 'cilantro', 'basil', 'spinach', 'avocado', 'pandan'], color: '#4D8B3B', clear: false },
  { keys: ['watermelon', 'strawberry', 'raspberry', 'cranberry', 'hibiscus', 'cherry', 'tomato', 'ketchup', 'gochujang', 'paprika', 'chili'], color: '#EF4444', clear: false },
  { keys: ['orange', 'carrot', 'peach', 'thai tea', 'papaya', 'cheddar', 'pumpkin'], color: '#F97316', clear: false },
  { keys: ['ube', 'taro', 'grape', 'blackberry', 'acai', 'lavender'], color: '#8B5CF6', clear: false },
  { keys: ['espresso', 'coffee', 'cold brew', 'cola', 'cocoa', 'chocolate', 'soy sauce', 'balsamic', 'teriyaki', 'worcestershire'], color: '#4B2E1E', clear: false },
  { keys: ['caramel', 'biscoff', 'maple', 'honey', 'brown sugar', 'ginger', 'peanut', 'sesame oil', 'cinnamon'], color: '#C58B55', clear: false },
  { keys: ['olive oil', 'vegetable oil', 'cooking oil', 'canola oil', 'butter', 'ghee', 'oil'], color: '#E8C458', clear: false },
  { keys: ['milk', 'oat milk', 'soy milk', 'coconut milk', 'cream', 'half and half', 'yogurt', 'rice', 'garlic', 'tofu', 'flour', 'cheese', 'mayo'], color: '#FAF6EE', clear: false },
  { keys: ['beef', 'pork', 'steak', 'tapa', 'bacon', 'sausage', 'ham'], color: '#A64B3A', clear: false },
  { keys: ['chicken', 'turkey', 'bread', 'toast', 'noodle', 'pasta', 'spaghetti'], color: '#E8C07D', clear: false },
  { keys: ['shrimp', 'salmon', 'crab'], color: '#FB7185', clear: false },
  { keys: ['water', 'club soda', 'sparkling', 'soda water', 'sprite', 'tonic', 'simple syrup', 'sugar syrup', 'syrup', 'ice', 'broth', 'stock'], color: '#D8F3FF', clear: true },
];

export function inferIngredientColor(name = '', station = 'beverage', recipeTitle = '') {
  const lower = `${name}`.toLowerCase();
  for (const rule of COLOR_RULES) {
    if (rule.keys.some((k) => lower.includes(k))) {
      return { color: rule.color, isClear: rule.clear };
    }
  }
  const titleLower = `${recipeTitle}`.toLowerCase();
  for (const rule of COLOR_RULES) {
    if (rule.keys.some((k) => titleLower.includes(k))) {
      return { color: rule.color, isClear: rule.clear };
    }
  }
  return {
    color: station === 'beverage' ? '#7DD3FC' : '#D9A760',
    isClear: false,
  };
}

export function inferIngredientType(name = '', station = 'beverage') {
  const lower = `${name}`.toLowerCase();
  if (lower.includes('ice')) return 'ice';
  if (lower.includes('boba') || lower.includes('pearl') || lower.includes('tapioca')) return 'solid';

  const garnishWords = ['mint', 'lemon slice', 'lime slice', 'orange slice', 'parsley', 'scallion', 'green onion', 'cilantro', 'basil', 'rosemary', 'chives', 'sesame'];
  if (garnishWords.some((w) => lower.includes(w))) return 'garnish';

  if (lower.includes('foam') || lower.includes('whipped')) return 'foam';

  const liquidWords = ['water', 'soda', 'juice', 'lemonade', 'syrup', 'curacao', 'curaçao', 'milk', 'cream', 'tea', 'coffee', 'espresso', 'oil', 'butter', 'sauce', 'vinegar', 'broth', 'stock', 'wine', 'honey', 'glaze', 'extract', 'cola', 'tonic'];
  if (liquidWords.some((w) => lower.includes(w))) return 'liquid';

  return station === 'beverage' ? 'liquid' : 'solid';
}

export function inferFoodType(name = '') {
  const lower = `${name}`.toLowerCase();
  if (lower.includes('rice')) return 'rice';
  if (lower.includes('egg')) return 'egg';
  if (lower.includes('garlic')) return 'garlic';
  if (lower.includes('pasta') || lower.includes('spaghetti') || lower.includes('noodle') || lower.includes('fettuccine')) return 'pasta';
  if (lower.includes('butter')) return 'butter';
  if (lower.includes('scallion') || lower.includes('green onion') || lower.includes('parsley') || lower.includes('cilantro')) return 'scallions';
  return undefined;
}

function inferGarnishKind(text = '') {
  const lower = text.toLowerCase();
  if (lower.includes('lemon') || lower.includes('lime') || lower.includes('orange') || lower.includes('citrus')) return 'lemon';
  if (lower.includes('mint') || lower.includes('basil') || lower.includes('rosemary')) return 'mint';
  if (lower.includes('caramel')) return 'caramel';
  if (lower.includes('parsley') || lower.includes('scallion') || lower.includes('green onion')) return 'parsley';
  return null;
}

function matchIngredientForStep(step, ingredients, fallbackIdx) {
  const text = `${step.requiredIngredient || ''} ${step.instruction || ''}`.toLowerCase();
  let bestIdx = -1;
  let bestScore = 0;

  ingredients.forEach((ing, idx) => {
    const ingName = (ing.name || '').toLowerCase().trim();
    if (!ingName) return;
    if (text.includes(ingName)) {
      const score = ingName.length + 20;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
      return;
    }
    const words = ingName.split(/\s+/).filter((w) => w.length >= 3 && !['with', 'cold', 'hot', 'fresh', 'cup', 'the', 'and'].includes(w));
    const matches = words.filter((w) => text.includes(w));
    if (matches.length > 0) {
      const score = matches.reduce((s, w) => s + w.length, 0);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }
  });

  if (bestIdx !== -1) return bestIdx;
  return Math.min(fallbackIdx, Math.max(0, ingredients.length - 1));
}

export function buildSimulationConfig({ title, station, container, ingredients, steps, defaultTip }) {
  const simIngredients = ingredients.map((ing, idx) => {
    const inferred = inferIngredientColor(ing.name, station, title);
    const color = ing.color || inferred.color;
    const type = inferIngredientType(ing.name, station);
    const foodType = station === 'cooking' ? inferFoodType(ing.name) : undefined;
    const isBoba = /boba|pearl|tapioca/i.test(ing.name || '');

    return {
      id: `ing-${idx}`,
      name: ing.name,
      color,
      isClear: !ing.color && inferred.isClear,
      type,
      foodType,
      isBoba,
      amountLabel: ing.quantity,
    };
  });

  const simUtensils =
    station === 'beverage'
      ? [
          { id: 'pour-spout', name: 'Pour Pitcher', action: 'pour' },
          { id: 'bar-spoon', name: 'Bar Spoon', action: 'stir' },
          { id: 'ice-scoop', name: 'Ice Scoop', action: 'scoop' },
        ]
      : [
          { id: 'pour-spout', name: 'Oil / Sauce Pitcher', action: 'pour' },
          { id: 'spatula', name: 'Wooden Spatula', action: 'stir' },
          { id: 'pan-heat', name: 'Stove Heat', action: 'fry' },
        ];

  let runningLiquidLevel = 0;
  let runningLiquidColor = station === 'beverage' ? '#E0F2FE' : '#E8C458';
  let hasNonClearColor = false;
  let runningHeat = 0;
  const runningPanItems = [];
  const recipeText = `${title} ${ingredients.map((i) => i.name).join(' ')}`.toLowerCase();
  const recipeSupportsFoam = /foam|froth|latte|cappuccino|macchiato|whipped|espresso|coffee/.test(recipeText);

  const simSteps = steps.map((s, idx) => {
    const lower = (s.instruction || '').toLowerCase();
    const ingIdx = matchIngredientForStep(s, simIngredients, idx);
    const matchedIng = simIngredients[ingIdx];

    const isLast = idx === steps.length - 1;
    const mentionsStir = /stir|mix|whisk|swirl|blend|toss|combine|scramble/.test(lower);
    const mentionsPour = /pour|add|drizzle|fill|top with|splash/.test(lower);
    const mentionsHeat = /heat|preheat|sear|fry|saut|simmer|toast|cook|melt/.test(lower);
    const mentionsPlate = /plate|serve|transfer/.test(lower);
    const mentionsGarnish = /garnish|top with|sprinkle/.test(lower);
    const isIceStep = matchedIng?.type === 'ice' || (lower.includes('ice') && !mentionsStir);

    let requiredAction = 'pour';
    let requiredUtensilId = simUtensils[0].id;

    if (station === 'beverage') {
      if (isIceStep) {
        requiredAction = 'scoop';
        requiredUtensilId = 'ice-scoop';
      } else if (mentionsStir && !mentionsPour) {
        requiredAction = 'stir';
        requiredUtensilId = 'bar-spoon';
      } else if (mentionsGarnish && !mentionsPour) {
        requiredAction = 'garnish';
        requiredUtensilId = 'bar-spoon';
      } else {
        requiredAction = 'pour';
        requiredUtensilId = 'pour-spout';
      }
    } else {
      if (mentionsPlate && isLast) {
        requiredAction = 'plate';
        requiredUtensilId = 'spatula';
      } else if (mentionsHeat && matchedIng?.type !== 'liquid' && !mentionsStir) {
        requiredAction = 'fry';
        requiredUtensilId = 'pan-heat';
      } else if (mentionsStir || matchedIng?.type === 'solid') {
        requiredAction = 'stir';
        requiredUtensilId = 'spatula';
      } else {
        requiredAction = 'pour';
        requiredUtensilId = 'pour-spout';
      }
    }

    let visualEffect;
    if (station === 'beverage') {
      if (matchedIng?.type === 'liquid' || requiredAction === 'pour') {
        runningLiquidLevel = Math.min(0.88, Math.max(0.24, runningLiquidLevel + 0.22));
        if (matchedIng && (!matchedIng.isClear || !hasNonClearColor)) {
          runningLiquidColor = matchedIng.color;
          if (!matchedIng.isClear) hasNonClearColor = true;
        }
      }
      const garnish = mentionsGarnish ? inferGarnishKind(lower) : null;
      const wantsFoam = (lower.includes('foam') || lower.includes('froth')) || (isLast && recipeSupportsFoam && mentionsStir);

      visualEffect = {
        liquidLevel: runningLiquidLevel,
        liquidColor: runningLiquidColor,
        addIce: isIceStep,
        addBoba: Boolean(matchedIng?.isBoba),
        stirAnimation: mentionsStir || requiredAction === 'stir',
        foamTop: wantsFoam,
        ...(garnish ? { garnish } : {}),
      };
    } else {
      if (matchedIng?.type === 'liquid') {
        runningLiquidLevel = Math.max(0.18, runningLiquidLevel);
        runningLiquidColor = matchedIng.color;
      }
      if (matchedIng?.foodType && !runningPanItems.includes(matchedIng.foodType)) {
        runningPanItems.push(matchedIng.foodType);
      }
      if (matchedIng && !runningPanItems.includes(matchedIng.id)) {
        runningPanItems.push(matchedIng.id);
      }
      if (mentionsHeat || mentionsStir) {
        runningHeat = container === 'skillet' ? 2 : 0;
      }
      const cookedState = isLast && (mentionsPlate || container === 'plate') ? 'plated' : runningHeat > 0 ? 'sauteed' : 'raw';
      const garnish = mentionsGarnish ? inferGarnishKind(lower) : null;

      visualEffect = {
        liquidLevel: runningLiquidLevel,
        liquidColor: runningLiquidColor,
        heatLevel: cookedState === 'plated' ? 0 : runningHeat,
        panItems: [...runningPanItems],
        cookedState,
        stirAnimation: mentionsStir,
        ...(garnish ? { garnish } : {}),
      };
    }

    return {
      stepNumber: idx + 1,
      instruction: s.instruction,
      requiredAction,
      requiredIngredientId: matchedIng ? matchedIng.id : 'ing-0',
      requiredUtensilId,
      quantity: s.requiredQuantity || matchedIng?.amountLabel || '1 portion',
      tip: s.tip || defaultTip,
      visualEffect,
    };
  });

  return {
    station,
    container,
    availableIngredients: simIngredients.map(({ isClear, ...rest }) => rest),
    availableUtensils: simUtensils,
    steps: simSteps,
  };
}
