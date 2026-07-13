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

export interface ProcessMenuResponse {
  items: MenuItem[];
  /** true if result came from DB cache; false if freshly analyzed by Gemini */
  cached: boolean;
}

export interface ProcessMenuErrorResponse {
  error: string;
}
