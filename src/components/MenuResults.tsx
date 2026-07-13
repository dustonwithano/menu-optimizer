'use client';

import { useMemo, useState } from 'react';
import MenuItemCard from './MenuItemCard';
import type { MenuItem, Targets } from '@/lib/types';

interface MenuResultsProps {
  items: MenuItem[];
  targets: Targets;
  isCached: boolean | null;
  restaurantName: string;
}

type SortKey = 'optimal' | 'calories' | 'protein' | 'price';

export default function MenuResults({
  items,
  targets,
  isCached,
  restaurantName,
}: MenuResultsProps) {
  const [sortKey, setSortKey] = useState<SortKey>('optimal');

  // ── Per-item optimal check ───────────────────────────────────────────────
  function isOptimal(item: MenuItem): boolean {
    return (
      item.estimated_calories <= targets.maxCalories &&
      item.estimated_protein >= targets.minProtein &&
      item.price <= targets.maxBudget
    );
  }

  const optimalCount = useMemo(
    () => items.filter(isOptimal).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, targets],
  );

  // ── Sorted items — re-computed on every target or sort change ────────────
  const sortedItems = useMemo(() => {
    const sorted = [...items];

    switch (sortKey) {
      case 'optimal':
        // Optimal items first, then by calories ascending within each group
        sorted.sort((a, b) => {
          const aOpt = isOptimal(a) ? 0 : 1;
          const bOpt = isOptimal(b) ? 0 : 1;
          if (aOpt !== bOpt) return aOpt - bOpt;
          return a.estimated_calories - b.estimated_calories;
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
  }, [items, targets, sortKey]);

  // ── Pill styles for sort buttons ─────────────────────────────────────────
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
                of {items.length} item{items.length !== 1 ? 's' : ''} optimal
              </span>
            </div>
            <p className="text-xs text-zinc-700 mt-0.5 truncate max-w-[200px]" title={restaurantName}>
              {restaurantName}
            </p>
          </div>

          {/* Cache badge */}
          {isCached !== null && (
            <span
              className={`shrink-0 text-xs font-medium px-3 py-1 rounded-full border ${
                isCached
                  ? 'text-sky-400 bg-sky-400/10 border-sky-400/30'
                  : 'text-violet-400 bg-violet-400/10 border-violet-400/30'
              }`}
            >
              {isCached ? '⚡ Loaded from cache' : '✦ Fresh AI analysis'}
            </span>
          )}
        </div>

        {/* Progress bar */}
        {items.length > 0 && (
          <div className="mt-3 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${(optimalCount / items.length) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* ── Sort controls ────────────────────────────────────────────────────── */}
      <div className="flex gap-2 flex-wrap">
        <span className="text-xs text-zinc-600 self-center mr-1">Sort:</span>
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

      {/* ── Item cards ───────────────────────────────────────────────────────── */}
      {optimalCount === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-5 py-6 text-center">
          <p className="text-sm text-zinc-500">No items match all three targets.</p>
          <p className="text-xs text-zinc-700 mt-1">Try relaxing the calorie cap, protein minimum, or budget.</p>
        </div>
      )}

      <div className="space-y-3">
        {sortedItems.map((item) => (
          <MenuItemCard key={item.id} item={item} targets={targets} />
        ))}
      </div>
    </section>
  );
}
