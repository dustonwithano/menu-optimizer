import { createServerSupabaseClient } from '@/lib/supabase';
import type { SavedRestaurant } from '@/lib/types';

export async function GET() {
  try {
    const supabase = createServerSupabaseClient();

    // Fetch all restaurants with a count of their menu items
    const { data, error } = await supabase
      .from('restaurants')
      .select('id, name, location_or_vibe, menu_items(count)')
      .order('name', { ascending: true });

    if (error) {
      console.error('[restaurants] Supabase fetch error:', error);
      return Response.json({ error: error.message }, { status: 500 });
    }

    // Supabase returns menu_items as [{ count: N }] when using count aggregation
    const restaurants: SavedRestaurant[] = (data ?? []).map((r) => ({
      id: r.id as string,
      name: r.name as string,
      location_or_vibe: r.location_or_vibe as string | null,
      item_count: (r.menu_items as unknown as { count: number }[])?.[0]?.count ?? 0,
    }));

    return Response.json(restaurants);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
    console.error('[restaurants] Unhandled error:', message);
    return Response.json({ error: message }, { status: 500 });
  }
}
