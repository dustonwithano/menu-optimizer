import { createClient } from '@supabase/supabase-js';

/**
 * Creates a Supabase client authenticated with the service_role key.
 *
 * IMPORTANT: This client bypasses Row Level Security entirely.
 * It must ONLY be used in server-side code (Route Handlers, Server Actions).
 * Never import or expose this in client components.
 *
 * Called once per request to avoid cross-request state leakage.
 */
export function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || url === 'YOUR_SUPABASE_PROJECT_URL_HERE') {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL is not configured. Add your Supabase project URL to .env.local and restart the dev server.',
    );
  }

  if (!key || key === 'YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE') {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not configured. Add your service_role key to .env.local and restart the dev server.',
    );
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
