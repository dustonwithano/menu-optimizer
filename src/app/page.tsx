'use client';

import { useState } from 'react';
import MenuForm from '@/components/MenuForm';
import TargetsBar from '@/components/TargetsBar';
import MenuResults from '@/components/MenuResults';
import SavedRestaurants from '@/components/SavedRestaurants';
import MealBuilder from '@/components/MealBuilder';
import type {
  MealItem,
  MenuItem,
  ProcessMenuErrorResponse,
  ProcessMenuResponse,
  Targets,
} from '@/lib/types';

const DEFAULT_TARGETS: Targets = {
  maxCalories: 800,
  minProtein: 30,
  maxBudget: 20,
};

export default function Home() {
  const [items, setItems]                         = useState<MenuItem[]>([]);
  const [targets, setTargets]                     = useState<Targets>(DEFAULT_TARGETS);
  const [isLoading, setIsLoading]                 = useState(false);
  const [error, setError]                         = useState<string | null>(null);
  const [isCached, setIsCached]                   = useState<boolean | null>(null);
  const [activeRestaurantName, setActiveRestaurant] = useState('');
  const [mealItems, setMealItems]                 = useState<MealItem[]>([]);

  // ── Menu processing ──────────────────────────────────────────────────────
  async function handleProcessMenu(data: {
    restaurantName: string;
    locationOrVibe: string;
    rawMenuText: string;
  }) {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/process-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({
          error: `HTTP ${res.status} — ${res.statusText}`,
        }))) as ProcessMenuErrorResponse;
        throw new Error(errBody.error ?? `HTTP ${res.status}`);
      }

      const result = (await res.json()) as ProcessMenuResponse;
      setItems(result.items);
      setIsCached(result.cached);
      setActiveRestaurant(data.restaurantName);
      setError(null);
      // Clear the meal when switching restaurants
      setMealItems([]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }

  // ── Saved restaurant click — no menu text needed (cache hit) ─────────────
  function handleSavedSelect(restaurantName: string) {
    handleProcessMenu({ restaurantName, locationOrVibe: '', rawMenuText: '' });
  }

  // ── Meal builder actions ─────────────────────────────────────────────────
  function addToMeal(item: MenuItem) {
    setMealItems((prev) => {
      const existing = prev.find((m) => m.menuItem.id === item.id);
      if (existing) {
        return prev.map((m) =>
          m.menuItem.id === item.id ? { ...m, quantity: m.quantity + 1 } : m,
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  }

  function incrementMealItem(itemId: string) {
    setMealItems((prev) =>
      prev.map((m) => (m.menuItem.id === itemId ? { ...m, quantity: m.quantity + 1 } : m)),
    );
  }

  function decrementMealItem(itemId: string) {
    setMealItems((prev) => {
      const entry = prev.find((m) => m.menuItem.id === itemId);
      if (!entry) return prev;
      if (entry.quantity <= 1) return prev.filter((m) => m.menuItem.id !== itemId);
      return prev.map((m) =>
        m.menuItem.id === itemId ? { ...m, quantity: m.quantity - 1 } : m,
      );
    });
  }

  const hasResults = items.length > 0;
  const hasMeal    = mealItems.length > 0;

  return (
    <main
      className="min-h-screen"
      // Extra bottom padding when meal builder is visible so cards aren't hidden behind it
      style={{ backgroundColor: '#09090b', paddingBottom: hasMeal ? '88px' : '80px' }}
    >
      {/* ── Sticky header ──────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-20 border-b border-zinc-800 px-5 py-4"
        style={{ backgroundColor: 'rgba(9,9,11,0.92)', backdropFilter: 'blur(10px)' }}
      >
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-none">
              Menu<span className="text-emerald-400">Optimizer</span>
            </h1>
            <p className="text-[11px] text-zinc-600 mt-0.5">
              AI macro &amp; cost analysis for restaurants
            </p>
          </div>
          {hasResults && !isLoading && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live
            </div>
          )}
        </div>
      </header>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <div className="max-w-lg mx-auto px-4 pt-5 space-y-4">
        {/* Saved restaurants — fetch on mount, refetch after loading */}
        <SavedRestaurants onSelect={handleSavedSelect} isLoading={isLoading} />

        {/* Input form */}
        <MenuForm onSubmit={handleProcessMenu} isLoading={isLoading} />

        {/* Error banner */}
        {error && (
          <div role="alert" className="rounded-2xl border border-red-800/60 bg-red-950/30 px-5 py-4">
            <p className="text-sm font-semibold text-red-400">Something went wrong</p>
            <p className="text-sm text-red-300/80 mt-1 leading-relaxed">{error}</p>
          </div>
        )}

        {/* Results section */}
        {hasResults && (
          <>
            <TargetsBar targets={targets} onChange={setTargets} />
            <MenuResults
              items={items}
              targets={targets}
              isCached={isCached}
              restaurantName={activeRestaurantName}
              onAddToMeal={addToMeal}
            />
          </>
        )}

        {/* Empty state */}
        {!hasResults && !error && !isLoading && (
          <div className="rounded-2xl border border-dashed border-zinc-800 px-5 py-10 text-center">
            <p className="text-2xl mb-3" aria-hidden="true">🍽️</p>
            <p className="text-sm font-medium text-zinc-400">
              Select a saved restaurant above or paste a new menu to get started
            </p>
            <p className="text-xs text-zinc-700 mt-2 leading-relaxed max-w-xs mx-auto">
              Processed menus are cached — you only use AI credits once per restaurant.
            </p>
          </div>
        )}
      </div>

      {/* ── Meal builder — fixed sticky bottom panel ──────────────────────── */}
      <MealBuilder
        mealItems={mealItems}
        onIncrement={incrementMealItem}
        onDecrement={decrementMealItem}
        onClear={() => setMealItems([])}
      />
    </main>
  );
}
