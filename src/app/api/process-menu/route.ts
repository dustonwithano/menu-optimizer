import { GoogleGenAI } from '@google/genai';
import { createServerSupabaseClient } from '@/lib/supabase';
import {
  MENU_SYSTEM_PROMPT,
  buildMenuUserPrompt,
  RESPONSE_SCHEMA,
  VALID_DISH_TYPES,
  VALID_MEAL_TIMES,
} from '@/config/prompts';
import type { MenuItem } from '@/lib/types';

// Shape of a single item returned by Gemini, before we sanitize it
interface GeminiMenuItem {
  name: string;
  description?: string;
  price: number | string;
  estimated_calories: number | string;
  estimated_protein: number | string;
  estimated_carbs: number | string;
  estimated_fat: number | string;
  estimation_rationale?: string;
  dish_type?: string;
  meal_time?: string[];
}

const VALID_DISH_TYPES_SET = new Set<string>(VALID_DISH_TYPES);
const VALID_MEAL_TIMES_SET = new Set<string>(VALID_MEAL_TIMES);

export async function POST(request: Request) {
  try {
    // ── Parse & validate request body ─────────────────────────────────────
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== 'object') {
      return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }

    const { restaurantName, locationOrVibe, rawMenuText } = body as {
      restaurantName?: string;
      locationOrVibe?: string;
      rawMenuText?: string;
    };

    const trimmedName = restaurantName?.trim() ?? '';
    const trimmedVibe = locationOrVibe?.trim() ?? '';
    const trimmedMenu = rawMenuText?.trim() ?? '';

    if (!trimmedName) {
      return Response.json({ error: 'restaurantName is required.' }, { status: 400 });
    }

    // ── Supabase client ────────────────────────────────────────────────────
    const supabase = createServerSupabaseClient();

    // ── Cache-hit check (ILIKE = case-insensitive) ─────────────────────────
    // If the restaurant is already in the DB, return stored items immediately
    // — zero Gemini API calls consumed.
    const { data: existingRestaurant, error: lookupError } = await supabase
      .from('restaurants')
      .select('id')
      .ilike('name', trimmedName)
      .maybeSingle();

    if (lookupError) {
      console.error('[process-menu] Supabase lookup error:', lookupError);
      return Response.json(
        { error: `Database lookup failed: ${lookupError.message}` },
        { status: 500 },
      );
    }

    if (existingRestaurant) {
      // ── CACHE HIT ──────────────────────────────────────────────────────
      const { data: cachedItems, error: itemsError } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', existingRestaurant.id)
        .order('created_at', { ascending: true });

      if (itemsError) {
        console.error('[process-menu] Cached items fetch error:', itemsError);
        return Response.json(
          { error: `Failed to fetch cached items: ${itemsError.message}` },
          { status: 500 },
        );
      }

      return Response.json({ items: cachedItems as MenuItem[], cached: true });
    }

    // ── CACHE MISS — rawMenuText is required from this point forward ───────
    if (!trimmedMenu) {
      return Response.json(
        { error: 'rawMenuText is required for new restaurants.' },
        { status: 400 },
      );
    }
    if (trimmedMenu.length < 20) {
      return Response.json(
        { error: 'rawMenuText is too short. Please paste at least a few menu items.' },
        { status: 400 },
      );
    }

    // ── Call Gemini ────────────────────────────────────────────────────────
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey || geminiApiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      return Response.json(
        { error: 'GEMINI_API_KEY is not configured. Add it to .env.local and restart.' },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({ apiKey: geminiApiKey });

    const geminiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: buildMenuUserPrompt(trimmedName, trimmedVibe, trimmedMenu),
      config: {
        systemInstruction: MENU_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const rawText = geminiResponse.text;

    if (!rawText) {
      return Response.json(
        { error: 'Gemini returned an empty response. Please try again.' },
        { status: 500 },
      );
    }

    // ── Parse Gemini JSON output ───────────────────────────────────────────
    let parsedItems: GeminiMenuItem[];
    try {
      const parsed = JSON.parse(rawText) as { items?: GeminiMenuItem[] } | GeminiMenuItem[];
      parsedItems = Array.isArray(parsed)
        ? (parsed as GeminiMenuItem[])
        : ((parsed as { items?: GeminiMenuItem[] }).items ?? []);
    } catch {
      console.error('[process-menu] JSON parse failed. Raw text length:', rawText.length);
      return Response.json(
        { error: 'Gemini returned malformed JSON. Please try again.' },
        { status: 500 },
      );
    }

    if (!Array.isArray(parsedItems) || parsedItems.length === 0) {
      return Response.json(
        {
          error:
            'Gemini found no menu items in the provided text. Make sure the menu text contains identifiable food items.',
        },
        { status: 422 },
      );
    }

    // ── Persist restaurant ─────────────────────────────────────────────────
    const { data: newRestaurant, error: insertRestaurantError } = await supabase
      .from('restaurants')
      .insert({ name: trimmedName, location_or_vibe: trimmedVibe || null })
      .select('id')
      .single();

    if (insertRestaurantError) {
      console.error('[process-menu] Restaurant insert error:', insertRestaurantError);
      return Response.json(
        { error: `Failed to save restaurant: ${insertRestaurantError.message}` },
        { status: 500 },
      );
    }

    // ── Sanitize & bulk-insert menu items ──────────────────────────────────
    const itemsPayload = parsedItems.map((item) => {
      // Sanitize dish_type — fall back to 'other' if Gemini returns invalid value
      const rawDishType = String(item.dish_type ?? '').toLowerCase().trim();
      const dish_type = VALID_DISH_TYPES_SET.has(rawDishType) ? rawDishType : 'other';

      // Sanitize meal_time — keep only valid values; fall back to all three
      const rawMealTimes = Array.isArray(item.meal_time) ? item.meal_time : [];
      const cleanedMealTimes = rawMealTimes
        .map((t) => String(t).toLowerCase().trim())
        .filter((t) => VALID_MEAL_TIMES_SET.has(t));
      const meal_time = cleanedMealTimes.length > 0
        ? cleanedMealTimes
        : ['breakfast', 'lunch', 'dinner'];

      return {
        restaurant_id: newRestaurant.id,
        name: String(item.name ?? 'Unknown Item').slice(0, 255),
        description: item.description ? String(item.description).slice(0, 1000) : null,
        price: Math.max(0, Number(item.price) || 0),
        estimated_calories: Math.max(0, Math.round(Number(item.estimated_calories) || 0)),
        estimated_protein: Math.max(0, Math.round(Number(item.estimated_protein) || 0)),
        estimated_carbs: Math.max(0, Math.round(Number(item.estimated_carbs) || 0)),
        estimated_fat: Math.max(0, Math.round(Number(item.estimated_fat) || 0)),
        estimation_rationale: String(item.estimation_rationale ?? '').slice(0, 1000),
        dish_type,
        meal_time,
      };
    });

    const { data: insertedItems, error: insertItemsError } = await supabase
      .from('menu_items')
      .insert(itemsPayload)
      .select();

    if (insertItemsError) {
      console.error('[process-menu] Menu items insert error:', insertItemsError);
      // Roll back the restaurant row to keep the DB clean
      await supabase.from('restaurants').delete().eq('id', newRestaurant.id);
      return Response.json(
        { error: `Failed to save menu items: ${insertItemsError.message}` },
        { status: 500 },
      );
    }

    return Response.json({ items: insertedItems as MenuItem[], cached: false });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
    console.error('[process-menu] Unhandled error:', message);
    return Response.json({ error: message }, { status: 500 });
  }
}
