-- =============================================================================
-- MenuOptimizer — Supabase Database Initialization
-- =============================================================================
-- HOW TO RUN:
--   1. Open your Supabase project dashboard
--   2. Navigate to the SQL Editor
--   3. Paste this entire file and click "Run"
--
-- This script is idempotent: safe to run multiple times.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Table: restaurants
-- Stores each restaurant with its name and style vibe.
-- The name column has a UNIQUE constraint which drives the cache-hit logic
-- in /api/process-menu.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS restaurants (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name             text        UNIQUE NOT NULL,
  location_or_vibe text,
  created_at       timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Table: menu_items
-- Stores AI-estimated nutritional data per item, linked to a restaurant.
-- Deleting a restaurant cascades and removes all its menu items.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS menu_items (
  id                    uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id         uuid        NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name                  text        NOT NULL,
  description           text,
  price                 numeric     NOT NULL,
  estimated_calories    integer     NOT NULL,
  estimated_protein     integer     NOT NULL,
  estimated_carbs       integer     NOT NULL,
  estimated_fat         integer     NOT NULL,
  estimation_rationale  text        NOT NULL,
  created_at            timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Disabled because this is a single-user private application.
-- All database operations are performed server-side via the service_role key,
-- which bypasses RLS regardless. Disabling it removes the overhead entirely.
-- ---------------------------------------------------------------------------
ALTER TABLE restaurants  DISABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items   DISABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
-- Speeds up cache-hit lookup using ILIKE (case-insensitive name match)
CREATE INDEX IF NOT EXISTS restaurants_name_lower_idx
  ON restaurants (LOWER(name));

-- Speeds up fetching all items for a given restaurant
CREATE INDEX IF NOT EXISTS menu_items_restaurant_id_idx
  ON menu_items (restaurant_id);
