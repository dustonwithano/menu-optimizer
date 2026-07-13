'use client';

import { useState } from 'react';
import type { MealItem } from '@/lib/types';

interface MealBuilderProps {
  mealItems: MealItem[];
  onIncrement: (itemId: string) => void;
  onDecrement: (itemId: string) => void;
  onClear: () => void;
}

export default function MealBuilder({
  mealItems,
  onIncrement,
  onDecrement,
  onClear,
}: MealBuilderProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Don't render at all when the meal is empty
  if (mealItems.length === 0) return null;

  // Compute totals
  const totals = mealItems.reduce(
    (acc, { menuItem, quantity }) => ({
      calories: acc.calories + menuItem.estimated_calories * quantity,
      protein:  acc.protein  + menuItem.estimated_protein  * quantity,
      carbs:    acc.carbs    + menuItem.estimated_carbs    * quantity,
      fat:      acc.fat      + menuItem.estimated_fat      * quantity,
      cost:     acc.cost     + menuItem.price              * quantity,
      items:    acc.items    + quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, cost: 0, items: 0 },
  );

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30"
      style={{ maxWidth: '100vw' }}
    >
      {/* Backdrop when expanded */}
      {isExpanded && (
        <div
          className="fixed inset-0 bg-black/40 z-20"
          onClick={() => setIsExpanded(false)}
          aria-hidden="true"
        />
      )}

      <div
        className="relative z-30 mx-auto max-w-lg rounded-t-2xl border-t border-x border-zinc-700 shadow-2xl shadow-black/60"
        style={{ backgroundColor: '#18181b' }} // zinc-900
      >
        {/* ── Collapsed bar / toggle ──────────────────────────────────────── */}
        <button
          type="button"
          onClick={() => setIsExpanded((p) => !p)}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Collapse meal builder' : 'Expand meal builder'}
        >
          {/* Left: label + item count */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base" aria-hidden="true">🍽️</span>
            <span className="text-sm font-bold text-white">Meal Builder</span>
            <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
              {totals.items}
            </span>
          </div>

          {/* Right: total cost + calories */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm font-bold text-white">${totals.cost.toFixed(2)}</span>
            <span className="text-xs text-zinc-400">{totals.calories} cal</span>
            <span
              className={`text-xs transition-transform duration-200 text-zinc-500 ${isExpanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            >
              ▾
            </span>
          </div>
        </button>

        {/* ── Expanded panel ──────────────────────────────────────────────── */}
        {isExpanded && (
          <div className="border-t border-zinc-800 px-5 pb-6 pt-4 space-y-4">
            {/* Macro totals bar */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Calories', value: totals.calories, unit: '' },
                { label: 'Protein', value: totals.protein, unit: 'g' },
                { label: 'Carbs', value: totals.carbs, unit: 'g' },
                { label: 'Fat', value: totals.fat, unit: 'g' },
              ].map(({ label, value, unit }) => (
                <div
                  key={label}
                  className="rounded-xl bg-zinc-800 border border-zinc-700 px-3 py-2 text-center"
                >
                  <p className="text-base font-bold text-white leading-none">
                    {Math.round(value)}
                    <span className="text-xs font-normal text-zinc-500 ml-0.5">{unit}</span>
                  </p>
                  <p className="text-[10px] text-zinc-600 mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            {/* Item list */}
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {mealItems.map(({ menuItem, quantity }) => (
                <div
                  key={menuItem.id}
                  className="flex items-center gap-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 px-3 py-2"
                >
                  {/* Name + macros */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-200 truncate">{menuItem.name}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      ${(menuItem.price * quantity).toFixed(2)} · {menuItem.estimated_calories * quantity} cal
                    </p>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onDecrement(menuItem.id)}
                      className="w-7 h-7 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white text-base font-bold flex items-center justify-center transition-colors leading-none"
                      aria-label={`Remove one ${menuItem.name}`}
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-bold text-white tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrement(menuItem.id)}
                      className="w-7 h-7 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white text-base font-bold flex items-center justify-center transition-colors leading-none"
                      aria-label={`Add another ${menuItem.name}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Clear button */}
            <button
              type="button"
              onClick={() => {
                onClear();
                setIsExpanded(false);
              }}
              className="w-full rounded-xl border border-zinc-700 py-2 text-sm font-medium text-zinc-500 hover:border-red-800/60 hover:text-red-400 transition-colors"
            >
              Clear Meal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
