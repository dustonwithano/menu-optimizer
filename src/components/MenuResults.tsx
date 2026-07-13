'use client';

import { useEffect, useMemo, useState } from 'react';
import MenuItemCard from './MenuItemCard';
import CategoryFilters from './CategoryFilters';
import type { CategoryFilters as CategoryFiltersType, MenuItem, Targets } from '@/lib/types';

interface MenuResultsProps {
  items: MenuItem[];
  targets: Targets;
  isCached: boolean | null;
  restaurantName: string;
  onAddToMeal: (item: MenuItem) => void;
}

type SortKey = 'optimal' | 'calories' | 'protein' | 'price';

export default function MenuResults({
  items,
  targets,
  isCached,
  restaurantName,
  onAddToMeal,
}: MenuResultsProps) {
  const [sortKey, setSortKey] = useState<SortKey>('optimal');
  const [filters, setFilters] = useState<CategoryFiltersType>({ dishTypes: [], mealTimes: [] });

  // Reset filters whenever a new restaurant's items are loaded
  useEffect(() => {
    setFilters({ dishTypes: [], mealTimes: [] });
    setSortKey('optimal');
  }, [items]);

  // ── Per-item optimal check ───────────────────────────────────────────────
  function isOptimal(item: MenuItem): boolean {
    return (
      item.estimated_calories <= targets.maxCalories &&
      item.estimated_protein  >= targets.minProtein  &&
      item.price              <= targets.maxBudget
    );
  }

  // ── Available filter options (only types present in this menu) ───────────
  const availableDishTypes = useMemo(
    () => [...new Set(items.map((i) => i.dish_type).filter(Boolean))].sort(),
    [items],
  );

  const availableMealTimes = useMemo(() => {
    const times = new Set<string>();
    items.forEach((i) => (i.meal_time ?? []).forEach((t) => times.add(t)));
    const order = ['breakfast', 'lunch', 'dinner'];
    return [...times].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }, [items]);

  // ── Category filtering (applied first) ───────────────────────────────────
  const categoryFiltered = useMemo(() => {
    return items.filter((item) => {
      if (
        filters.dishTypes.length > 0 &&
        !filters.dishTypes.includes(item.dish_type)
      ) return false;
      if (
        filters.mealTimes.length > 0 &&
        !(item.meal_time ?? []).some((t) => filters.mealTimes.includes(t))
      ) return false;
      return true;
    });
  }, [items, filters]);

  // ── Optimal count (within current category view) ─────────────────────────
  const optimalCount = useMemo(
    () => categoryFiltered.filter(isOptimal).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categoryFiltered, targets],
  );

  // ── Sorted items ─────────────────────────────────────────────────────────
  const sortedItems = useMemo(() => {
    const sorted = [...categoryFiltered];
    switch (sortKey) {
      case 'optimal':
        sorted.sort((a, b) => {
          const diff = (isOptimal(a) ? 0 : 1) - (isOptimal(b) ? 0 : 1);
          return diff !== 0 ? diff : a.estimated_calories - b.estimated_calories;
        });
        break;
      case 'calories':
        sorted.sort((a, b) => a.estimated_calories - b.estimated_calories);
        break;
      case 'protein':
        sorted.sort((a, b) => b.estimated_protein - a.estimated_protein);
        break;
      case 'price':
        sorted.sort((a, b) => a.price - b.price);
        break;
    }
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFiltered, targets, sortKey]);

  function pillClass(key: SortKey) {
    return sortKey === key
      ? 'bg-zinc-700 text-white border-zinc-600'
      : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300';
  }

  return (
    <section aria-label="Menu analysis results" className="space-y-3">
      {/* ── Summary bar ─────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-5 py-4 shadow-xl shadow-black/30">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-emerald-400">{optimalCount}</span>
              <span className="text-sm text-zinc-500">
                of {categoryFiltered.length} item{categoryFiltered.length !== 1 ? 's' : ''} optimal
                {filters.dishTypes.length > 0 || filters.mealTimes.length > 0
                  ? ` (filtered from ${items.length})`
                  : ''}
              </span>
            </div>
            <p className="text-xs text-zinc-700 mt-0.5 truncate max-w-[200px]" title={restaurantName}>
              {restaurantName}
            </p>
          </div>

          {isCached !== null && (
            <span className={`shrink-0 text-xs font-medium px-3 py-1 rounded-full border ${
              isCached
                ? 'text-sky-400 bg-sky-400/10 border-sky-400/30'
                : 'text-violet-400 bg-violet-400/10 border-violet-400/30'
            }`}>
              {isCached ? '⚡ Loaded from cache' : '✦ Fresh AI analysis'}
            </span>
          )}
        </div>

        {/* Optimal progress bar */}
        {categoryFiltered.length > 0 && (
          <div className="mt-3 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${(optimalCount / categoryFiltered.length) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* ── Category filters ─────────────────────────────────────────────────── */}
      <CategoryFilters
        availableDishTypes={availableDishTypes}
        availableMealTimes={availableMealTimes}
        filters={filters}
        onChange={setFilters}
        totalItems={items.length}
        visibleItems={categoryFiltered.length}
      />

      {/* ── Sort controls ────────────────────────────────────────────────────── */}
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-xs text-zinc-600">Sort:</span>
        {(
          [
            { key: 'optimal', label: 'Optimal first' },
            { key: 'calories', label: 'Lowest cal' },
            { key: 'protein', label: 'Highest protein' },
            { key: 'price', label: 'Lowest price' },
          ] as { key: SortKey; label: string }[]
        ).map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setSortKey(key)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${pillClass(key)}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Empty state ──────────────────────────────────────────────────────── */}
      {categoryFiltered.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-5 py-8 text-center">
          <p className="text-sm text-zinc-500">No items match the active filters.</p>
          <button
            type="button"
            onClick={() => setFilters({ dishTypes: [], mealTimes: [] })}
            className="mt-2 text-xs text-emerald-500 hover:text-emerald-400 transition-colors"
          >
            Clear filters
          </button>
        </div>
      )}

      {categoryFiltered.length > 0 && optimalCount === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-center">
          <p className="text-xs text-zinc-500">
            No items pass all three targets in this view. Try relaxing the sliders.
          </p>
        </div>
      )}

      {/* ── Item cards ───────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        {sortedItems.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            targets={targets}
            onAddToMeal={onAddToMeal}
          />
        ))}
      </div>
    </section>
  );
}
