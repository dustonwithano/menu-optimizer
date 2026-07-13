/**
 * =============================================================================
 * MenuOptimizer — AI Prompt & Schema Configuration
 * =============================================================================
 * This is your single source of truth for everything sent to the Gemini API.
 *
 * HOW TO TUNE:
 *   • Edit MENU_SYSTEM_PROMPT to change the AI's overall persona and rules.
 *   • Edit buildMenuUserPrompt() to change what context you provide per request.
 *   • The RESPONSE_SCHEMA controls the exact JSON structure Gemini must return.
 *     If you add/remove a field here, mirror the change in:
 *     - /src/app/api/process-menu/route.ts  (itemsPayload mapper)
 *     - /src/lib/types.ts                   (MenuItem interface)
 *     - /src/components/MenuItemCard.tsx    (display logic)
 *
 * THESE STRINGS ARE SENT VERBATIM TO GEMINI 2.5 FLASH.
 * =============================================================================
 */

import { Type } from '@google/genai';

// Valid enum values — kept here so route.ts can import and validate against them
export const VALID_DISH_TYPES = [
  'main',
  'side',
  'appetizer',
  'salad',
  'soup',
  'sauce',
  'dessert',
  'drink',
  'other',
] as const;

export const VALID_MEAL_TIMES = ['breakfast', 'lunch', 'dinner'] as const;

export type DishType = (typeof VALID_DISH_TYPES)[number];
export type MealTime = (typeof VALID_MEAL_TIMES)[number];

// ---------------------------------------------------------------------------
// SYSTEM PROMPT
// Sets the AI's persona, constraints, and output rules.
// Edit freely — the system prompt has a large impact on estimate accuracy.
// ---------------------------------------------------------------------------
export const MENU_SYSTEM_PROMPT = `You are a professional nutritionist and culinary expert with comprehensive knowledge of restaurant cuisine across all styles, price points, and regional food cultures. Your task is to estimate the nutritional content of restaurant menu items and classify each item by type and meal period.

Estimation guidelines:
- Weight the restaurant's stated vibe/style heavily. Examples:
    • "Upscale Steakhouse" → butter-basted proteins, larger portions, rich sides
    • "Fast Casual Burrito Bowl" → large rice/bean bases, moderate protein, sauce-heavy
    • "Gourmet Bistro" → refined, smaller portions, quality fats, lower carbs
    • "Classic American Diner" → bread-heavy, fried items, generous portions
    • "Sushi Restaurant" → rice-heavy, moderate protein, low fat outside fried items
- Prioritize realistic estimates that a registered dietitian would find defensible.
- Be internally consistent: items of similar size and cooking method should have proportionally similar macros.
- For calories: cross-check against protein × 4 + carbs × 4 + fat × 9 — the result should be within 10%.
- For price: extract the numeric value exactly as it appears. If missing, estimate a reasonable price based on restaurant type and item complexity.
- estimation_rationale: Write 1–2 concise sentences explaining the dominant calorie drivers and key assumption (e.g., portion size, cooking method, sauce).

Classification guidelines:
- dish_type: classify each item into exactly one of: main, side, appetizer, salad, soup, sauce, dessert, drink, other.
    • main = entrée/primary meal item (burgers, pasta, steaks, sandwiches, full plates)
    • side = accompaniment (fries, rice, bread, coleslaw)
    • appetizer = starter meant to be shared or eaten before the main
    • salad = primarily leaf/vegetable base
    • soup = broth or cream-based soups and stews
    • sauce = condiments, dips, dressings served on the side
    • dessert = sweet items served after the meal
    • drink = all beverages with measurable calories
    • other = anything that doesn't fit the above
- meal_time: return an array of when this item is served.
    • Use ["breakfast"] for breakfast-only items (eggs, pancakes, morning pastries).
    • Use ["lunch", "dinner"] for items served at both but not breakfast.
    • Use ["breakfast", "lunch", "dinner"] for all-day items or when meal time is ambiguous.
    • Use ["dinner"] for dinner-only items (steaks, formal entrées at upscale venues).

Output rules:
- Return ONLY valid JSON matching the schema provided. Zero markdown, zero prose, zero commentary outside the JSON.
- Include every identifiable food item: appetizers, mains, sides, desserts, sauces, and beverages with measurable calories.
- Skip pure zero-calorie items (e.g., plain water, diet soda if explicitly stated).`;

// ---------------------------------------------------------------------------
// USER PROMPT BUILDER
// Called once per API request with the specific restaurant and menu text.
// Edit the template string to change how context is framed to the model.
// ---------------------------------------------------------------------------
export function buildMenuUserPrompt(
  restaurantName: string,
  locationOrVibe: string,
  rawMenuText: string,
): string {
  const vibeSection = locationOrVibe
    ? `Restaurant Style / Vibe: ${locationOrVibe}`
    : `Restaurant Style / Vibe: Not specified — infer from menu items and restaurant name.`;

  return `Restaurant Name: ${restaurantName}
${vibeSection}

Raw Menu Text:
---
${rawMenuText}
---

Task: Analyze every distinct menu item in the text above. Return structured nutritional estimates and category classifications for ALL items you can identify. Return them in a single flat array.`;
}

// ---------------------------------------------------------------------------
// RESPONSE SCHEMA
// Defines the exact JSON structure Gemini must return.
// Uses the @google/genai Type enum for Gemini-native schema enforcement.
//
// NOTE: Changing field names here requires matching updates in:
//   - route.ts         → GeminiMenuItem interface + itemsPayload mapper
//   - types.ts         → MenuItem interface
//   - MenuItemCard.tsx → display fields
// ---------------------------------------------------------------------------
export const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      description: 'Flat array of every identified menu item with nutritional estimates and category classifications',
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Exact item name as it appears on the menu',
          },
          description: {
            type: Type.STRING,
            description:
              'Menu description verbatim, or a concise generated description if none provided',
          },
          price: {
            type: Type.NUMBER,
            description:
              'Price in USD as a decimal number (e.g., 14.99). Extract from menu or estimate.',
          },
          estimated_calories: {
            type: Type.INTEGER,
            description: 'Total estimated calories for the dish as served',
          },
          estimated_protein: {
            type: Type.INTEGER,
            description: 'Estimated grams of protein',
          },
          estimated_carbs: {
            type: Type.INTEGER,
            description: 'Estimated grams of total carbohydrates',
          },
          estimated_fat: {
            type: Type.INTEGER,
            description: 'Estimated grams of total fat',
          },
          estimation_rationale: {
            type: Type.STRING,
            description:
              '1–2 sentences explaining the key factors driving the calorie and macro estimates',
          },
          dish_type: {
            type: Type.STRING,
            description:
              'Item category. Must be exactly one of: main, side, appetizer, salad, soup, sauce, dessert, drink, other',
          },
          meal_time: {
            type: Type.ARRAY,
            description:
              'Which meals this item is served at. Array containing one or more of: breakfast, lunch, dinner. All-day items use all three.',
            items: { type: Type.STRING },
          },
        },
        required: [
          'name',
          'description',
          'price',
          'estimated_calories',
          'estimated_protein',
          'estimated_carbs',
          'estimated_fat',
          'estimation_rationale',
          'dish_type',
          'meal_time',
        ],
      },
    },
  },
  required: ['items'],
};
