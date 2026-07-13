-- =============================================================================
-- MenuOptimizer — Category Migration
-- =============================================================================
-- Run this in your Supabase SQL Editor (once, before re-processing restaurants).
--
-- WARNING: Step 1 deletes ALL existing restaurant and menu data.
-- After running, re-submit your restaurants through the app to get
-- fresh AI analysis with dish_type and meal_time categories.
-- =============================================================================

-- Step 1: Wipe existing cached data
-- (TRUNCATE CASCADE removes restaurants and cascades to menu_items via FK)
TRUNCATE TABLE restaurants CASCADE;

-- Step 2: Add category columns to menu_items
ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS dish_type text NOT NULL DEFAULT 'other',
  ADD COLUMN IF NOT EXISTS meal_time text[] NOT NULL DEFAULT ARRAY['breakfast','lunch','dinner']::text[];

-- Step 3: Index for potential server-side filtering later
CREATE INDEX IF NOT EXISTS menu_items_dish_type_idx ON menu_items (dish_type);
