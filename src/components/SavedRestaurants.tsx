'use client';

import { useEffect, useState } from 'react';
import type { SavedRestaurant } from '@/lib/types';

interface SavedRestaurantsProps {
  /** Called when a saved restaurant chip is clicked — triggers instant cache load */
  onSelect: (restaurantName: string) => void;
  isLoading: boolean;
}

export default function SavedRestaurants({ onSelect, isLoading }: SavedRestaurantsProps) {
  const [restaurants, setRestaurants] = useState<SavedRestaurant[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    fetch('/api/restaurants')
      .then((r) => r.json())
      .then((data: SavedRestaurant[] | { error: string }) => {
        if (Array.isArray(data)) {
          setRestaurants(data);
        } else {
          setError(data.error);
        }
      })
      .catch(() => setError('Could not load saved restaurants.'))
      .finally(() => setFetching(false));
  }, []);

  // Re-fetch after a new restaurant is processed (isLoading flips false)
  const [prevLoading, setPrevLoading] = useState(false);
  useEffect(() => {
    if (prevLoading && !isLoading) {
      fetch('/api/restaurants')
        .then((r) => r.json())
        .then((data: SavedRestaurant[] | { error: string }) => {
          if (Array.isArray(data)) setRestaurants(data);
        })
        .catch(() => {});
    }
    setPrevLoading(isLoading);
  }, [isLoading, prevLoading]);

  // Don't render the section at all if still fetching and no data yet
  if (fetching) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="flex items-center gap-2 text-xs text-zinc-600">
          <span className="spinner" style={{ width: 14, height: 14 }} />
          Loading saved restaurants…
        </div>
      </div>
    );
  }

  if (error) {
    return null; // Silently hide on error — not critical
  }

  if (restaurants.length === 0) {
    return null; // Nothing saved yet — hide entirely
  }

  return (
    <section
      aria-label="Saved restaurants"
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 shadow-xl shadow-black/30"
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsCollapsed((p) => !p)}
        className="w-full flex items-center justify-between gap-2 text-left"
        aria-expanded={!isCollapsed}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
            Saved Restaurants
          </span>
          <span className="rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
            {restaurants.length}
          </span>
        </div>
        <span
          className={`text-zinc-600 text-xs transition-transform duration-200 ${isCollapsed ? '' : 'rotate-180'}`}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {/* Restaurant chips */}
      {!isCollapsed && (
        <div className="mt-3 flex flex-wrap gap-2">
          {restaurants.map((r) => (
            <button
              key={r.id}
              type="button"
              disabled={isLoading}
              onClick={() => onSelect(r.name)}
              title={r.location_or_vibe ?? undefined}
              className="
                group flex items-center gap-1.5
                rounded-xl border border-zinc-700 bg-zinc-800
                px-3 py-1.5 text-left
                hover:border-emerald-500/50 hover:bg-emerald-950/30
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-all duration-150
              "
            >
              <span className="text-sm font-medium text-zinc-200 group-hover:text-white leading-tight">
                {r.name}
              </span>
              <span className="text-[11px] font-medium text-zinc-600 group-hover:text-zinc-400 shrink-0">
                {r.item_count} items
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
