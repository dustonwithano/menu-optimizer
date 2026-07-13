// =============================================================================
// MenuOptimizer — Shared TypeScript Interfaces
// =============================================================================

export interface Restaurant {
  id: string;
  name: string;
  location_or_vibe: string | null;
  created_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  price: number;
  estimated_calories: number;
  estimated_protein: number;
  estimated_carbs: number;
  estimated_fat: number;
  estimation_rationale: string;
  dish_type: string;
  meal_time: string[];
  created_at: string;
}

/** The three user-controlled optimization gates. */
export interface Targets {
  /** Calorie ceiling — items must have ≤ this many calories. */
  maxCalories: number;
  /** Protein floor — items must have ≥ this many grams of protein. */
  minProtein: number;
  /** Budget ceiling — items must cost ≤ this dollar amount. */
  maxBudget: number;
}

/** Active category filter state. Empty array = show all. */
export interface CategoryFilters {
  dishTypes: string[];
  mealTimes: string[];
}

/** A single item in the meal builder with a quantity counter. */
export interface MealItem {
  menuItem: MenuItem;
  quantity: number;
}

/** Shape returned by GET /api/restaurants */
export interface SavedRestaurant {
  id: string;
  name: string;
  location_or_vibe: string | null;
  item_count: number;
}

export interface ProcessMenuResponse {
  items: MenuItem[];
  /** true if result came from DB cache; false if freshly analyzed by Gemini */
  cached: boolean;
}

export interface ProcessMenuErrorResponse {
  error: string;
}
