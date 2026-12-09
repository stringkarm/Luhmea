export const INITIAL_CATEGORIES = [
  // Beverages
  { id: 'coffee-espresso', name: 'Coffee & Espresso', group: 'beverage', icon: 'Coffee', description: 'Rich espresso pulls, lattes, and café classics.' },
  { id: 'iced-coffee', name: 'Iced Coffee', group: 'beverage', icon: 'GlassWater', description: 'Chilled brews, macchiatos, and cold foams.' },
  { id: 'milk-tea-boba', name: 'Milk Tea & Bubble Tea', group: 'beverage', icon: 'CupSoda', description: 'Creamy teas with chewy tapioca pearls.' },
  { id: 'matcha-drinks', name: 'Matcha Drinks', group: 'beverage', icon: 'Leaf', description: 'Ceremonial matcha lattes, tonics, and whisked blends.' },
  { id: 'traditional-tea', name: 'Traditional Tea', group: 'beverage', icon: 'Sparkles', description: 'Loose-leaf infusions, oolong, and herbal brews.' },
  { id: 'fruit-tea', name: 'Fruit Tea', group: 'beverage', icon: 'Citrus', description: 'Bright iced teas infused with fresh fruit.' },
  { id: 'smoothies-milkshakes', name: 'Smoothies & Milkshakes', group: 'beverage', icon: 'IceCream', description: 'Blended fruit smoothies and creamy shakes.' },
  { id: 'fresh-juices', name: 'Fresh Juices', group: 'beverage', icon: 'Droplets', description: 'Cold-pressed and freshly squeezed juices.' },
  { id: 'lemonades', name: 'Lemonades', group: 'beverage', icon: 'Sun', description: 'Zesty citrus refreshers and calamansi coolers.' },
  { id: 'mocktails', name: 'Mocktails', group: 'beverage', icon: 'Wine', description: 'Layered zero-proof craft beverages.' },
  { id: 'homemade-refreshing', name: 'Homemade Refreshing Drinks', group: 'beverage', icon: 'Wind', description: 'Everyday homemade coolers and agua frescas.' },

  // Food
  { id: 'breakfast-meals', name: 'Breakfast Meals', group: 'food', icon: 'EggFried', description: 'Morning staples, eggs, pancakes, and silog plates.' },
  { id: 'sandwiches-burgers', name: 'Sandwiches & Burgers', group: 'food', icon: 'Sandwich', description: 'Toasted melts, smash burgers, and café clubs.' },
  { id: 'pasta-noodles', name: 'Pasta & Noodles', group: 'food', icon: 'Utensils', description: 'Silky carbonara, ramen, and stir-fried noodles.' },
  { id: 'rice-meals', name: 'Rice Meals', group: 'food', icon: 'Bowl', description: 'Hearty rice bowls, fried rice, and savory toppers.' },
  { id: 'chicken-meat', name: 'Chicken & Meat Dishes', group: 'food', icon: 'Flame', description: 'Pan-seared, braised, and roasted savory mains.' },
  { id: 'seafood-dishes', name: 'Seafood Dishes', group: 'food', icon: 'Fish', description: 'Garlic butter shrimp, seared salmon, and more.' },
  { id: 'filipino-dishes', name: 'Filipino Dishes', group: 'food', icon: 'ChefHat', description: 'Comforting classics like adobo, sinigang, and silog.' },
  { id: 'snacks-street-food', name: 'Snacks & Street Food', group: 'food', icon: 'Cookie', description: 'Quick bites, skewers, and crispy street favorites.' },
  { id: 'desserts', name: 'Desserts', group: 'food', icon: 'CakeSlice', description: 'Sweet finishes, custards, and café treats.' },
  { id: 'cakes-pastries', name: 'Cakes & Pastries', group: 'food', icon: 'Croissant', description: 'Baked tarts, sponge cakes, and flaky pastries.' },
  { id: 'no-bake-recipes', name: 'No-Bake Recipes', group: 'food', icon: 'Snowflake', description: 'Chilled cheesecakes and fridge-set sweets.' },
  { id: 'quick-student-meals', name: 'Quick Meals for Students', group: 'food', icon: 'Clock', description: '15-minute budget-friendly dorm & kitchen meals.' },
];

export const SPECIALTY_OPTIONS = [
  'Coffee enthusiast',
  'Home barista',
  'Baking lover',
  'Filipino food specialist',
  'Dessert creator',
  'Beginner cook',
  'Matcha & tea crafter',
  'Quick meal prepper',
];

export const ACHIEVEMENTS_CATALOG = [
  { id: 'first-brew', title: 'First Brew', description: 'Complete your first beverage simulation.', icon: '☕', threshold: 1, type: 'beverage_sim' },
  { id: 'first-meal', title: 'First Meal', description: 'Complete your first food cooking simulation.', icon: '🍳', threshold: 1, type: 'food_sim' },
  { id: 'beginner-barista', title: 'Beginner Barista', description: 'Finish 3 interactive 3D drink simulations.', icon: '🧋', threshold: 3, type: 'beverage_sim' },
  { id: 'dessert-explorer', title: 'Dessert Explorer', description: 'Explore or complete a dessert or no-bake recipe.', icon: '🍰', threshold: 1, type: 'dessert' },
  { id: 'kitchen-rookie', title: 'Kitchen Rookie', description: 'Complete 3 recipes in Luhmea.', icon: '👨‍🍳', threshold: 3, type: 'total_completed' },
  { id: 'recipe-creator', title: 'Recipe Creator', description: 'Publish your first community recipe.', icon: '📝', threshold: 1, type: 'published' },
  { id: 'community-favorite', title: 'Community Favorite', description: 'Save 3+ recipes and engage with creators.', icon: '💛', threshold: 3, type: 'saved' },
];
