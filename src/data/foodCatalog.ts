export interface FoodCatalogItem {
  id: string;
  name: string;
  serving: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  category: 'Protein' | 'Carbs & Grains' | 'Fruits & Veg' | 'Healthy Fats' | 'Prepared Meals';
}

export const OFFLINE_FOOD_CATALOG: FoodCatalogItem[] = [
  { id: 'food-chicken', name: 'Grilled Chicken Breast', serving: '150 g cooked', calories: 248, proteinG: 46, carbsG: 0, fatG: 5, category: 'Protein' },
  { id: 'food-eggs', name: 'Whole Eggs (2 Large)', serving: '2 eggs (100 g)', calories: 143, proteinG: 13, carbsG: 1, fatG: 10, category: 'Protein' },
  { id: 'food-egg-whites', name: 'Egg Whites', serving: '150 g (4 whites)', calories: 78, proteinG: 16, carbsG: 1, fatG: 0, category: 'Protein' },
  { id: 'food-salmon', name: 'Baked Salmon Fillet', serving: '150 g', calories: 312, proteinG: 34, carbsG: 0, fatG: 19, category: 'Protein' },
  { id: 'food-tuna', name: 'Tuna in Water (Drained)', serving: '1 can (120 g)', calories: 130, proteinG: 29, carbsG: 0, fatG: 1, category: 'Protein' },
  { id: 'food-greek-yogurt', name: 'Plain Non-Fat Greek Yogurt', serving: '200 g cup', calories: 118, proteinG: 20, carbsG: 7, fatG: 1, category: 'Protein' },
  { id: 'food-cottage-cheese', name: 'Low-Fat Cottage Cheese', serving: '150 g', calories: 123, proteinG: 18, carbsG: 5, fatG: 3, category: 'Protein' },
  { id: 'food-whey', name: 'Whey Protein Shake (Water)', serving: '1 scoop (32 g)', calories: 120, proteinG: 24, carbsG: 3, fatG: 1, category: 'Protein' },
  { id: 'food-tofu', name: 'Firm Tofu', serving: '150 g', calories: 145, proteinG: 16, carbsG: 4, fatG: 8, category: 'Protein' },
  { id: 'food-lean-beef', name: 'Extra Lean Ground Beef (93/7)', serving: '150 g cooked', calories: 270, proteinG: 37, carbsG: 0, fatG: 12, category: 'Protein' },
  { id: 'food-oats', name: 'Rolled Oats (Dry)', serving: '60 g (3/4 cup)', calories: 228, proteinG: 8, carbsG: 40, fatG: 4, category: 'Carbs & Grains' },
  { id: 'food-white-rice', name: 'Steamed White Rice', serving: '1 cup (160 g)', calories: 206, proteinG: 4, carbsG: 45, fatG: 0, category: 'Carbs & Grains' },
  { id: 'food-brown-rice', name: 'Cooked Brown Rice', serving: '1 cup (195 g)', calories: 218, proteinG: 5, carbsG: 46, fatG: 2, category: 'Carbs & Grains' },
  { id: 'food-quinoa', name: 'Cooked Quinoa', serving: '1 cup (185 g)', calories: 222, proteinG: 8, carbsG: 39, fatG: 4, category: 'Carbs & Grains' },
  { id: 'food-sweet-potato', name: 'Baked Sweet Potato', serving: '1 medium (150 g)', calories: 135, proteinG: 3, carbsG: 31, fatG: 0, category: 'Carbs & Grains' },
  { id: 'food-whole-toast', name: 'Whole Wheat Bread', serving: '2 slices (70 g)', calories: 175, proteinG: 8, carbsG: 30, fatG: 3, category: 'Carbs & Grains' },
  { id: 'food-lentils', name: 'Cooked Lentils', serving: '1 cup (198 g)', calories: 230, proteinG: 18, carbsG: 40, fatG: 1, category: 'Carbs & Grains' },
  { id: 'food-black-beans', name: 'Cooked Black Beans', serving: '1 cup (172 g)', calories: 227, proteinG: 15, carbsG: 41, fatG: 1, category: 'Carbs & Grains' },
  { id: 'food-pasta', name: 'Whole Wheat Pasta (Cooked)', serving: '1.5 cups (210 g)', calories: 260, proteinG: 11, carbsG: 54, fatG: 2, category: 'Carbs & Grains' },
  { id: 'food-banana', name: 'Banana', serving: '1 medium (118 g)', calories: 105, proteinG: 1, carbsG: 27, fatG: 0, category: 'Fruits & Veg' },
  { id: 'food-apple', name: 'Apple', serving: '1 medium (182 g)', calories: 95, proteinG: 0, carbsG: 25, fatG: 0, category: 'Fruits & Veg' },
  { id: 'food-berries', name: 'Mixed Berries', serving: '1 cup (150 g)', calories: 75, proteinG: 1, carbsG: 18, fatG: 0, category: 'Fruits & Veg' },
  { id: 'food-broccoli', name: 'Steamed Broccoli', serving: '1.5 cups (140 g)', calories: 48, proteinG: 4, carbsG: 10, fatG: 0, category: 'Fruits & Veg' },
  { id: 'food-salad-greens', name: 'Mixed Greens & Veggies', serving: '2 cups (120 g)', calories: 35, proteinG: 2, carbsG: 7, fatG: 0, category: 'Fruits & Veg' },
  { id: 'food-avocado', name: 'Avocado (Half)', serving: '1/2 fruit (75 g)', calories: 120, proteinG: 2, carbsG: 6, fatG: 11, category: 'Healthy Fats' },
  { id: 'food-peanut-butter', name: 'Natural Peanut Butter', serving: '2 tbsp (32 g)', calories: 188, proteinG: 8, carbsG: 6, fatG: 16, category: 'Healthy Fats' },
  { id: 'food-almonds', name: 'Raw Almonds', serving: '28 g (handful)', calories: 164, proteinG: 6, carbsG: 6, fatG: 14, category: 'Healthy Fats' },
  { id: 'food-olive-oil', name: 'Extra Virgin Olive Oil', serving: '1 tbsp (14 g)', calories: 119, proteinG: 0, carbsG: 0, fatG: 14, category: 'Healthy Fats' },
  { id: 'food-milk', name: 'Low-Fat Milk (1%)', serving: '250 ml glass', calories: 105, proteinG: 8, carbsG: 12, fatG: 2, category: 'Protein' },
  { id: 'food-chicken-rice-bowl', name: 'Chicken, Rice & Broccoli Bowl', serving: '1 full bowl', calories: 510, proteinG: 48, carbsG: 58, fatG: 8, category: 'Prepared Meals' },
  { id: 'food-turkey-sandwich', name: 'Whole Grain Turkey Sandwich', serving: '1 sandwich', calories: 380, proteinG: 32, carbsG: 38, fatG: 10, category: 'Prepared Meals' },
  { id: 'food-oats-protein', name: 'Protein Oatmeal + Banana', serving: '1 bowl', calories: 453, proteinG: 33, carbsG: 68, fatG: 5, category: 'Prepared Meals' },
];
