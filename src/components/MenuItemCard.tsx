'use client';

import { useState } from 'react';
import type { MenuItem, Targets } from '@/lib/types';

interface MenuItemCardProps {
  item: MenuItem;
  targets: Targets;
  onAddToMeal: (item: MenuItem) => void;
}

interface MacroPillProps {
  label: string;
  value: number;
  unit: string;
  passes?: boolean; // undefined = neutral (no gate for this macro)
}

function MacroPill({ label, value, unit, passes }: MacroPillProps) {
  let colorClasses: string;
  if (passes === true) {
    colorClasses = 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
  } else if (passes === false) {
    colorClasses = 'bg-red-500/12 text-red-400 border border-red-500/25';
  } else {
    colorClasses = 'bg-zinc-800 text-zinc-400 border border-zinc-700';
  }
  return (
    <span className={`inline-flex items-center gap-0.5 rounded-lg px-2.5 py-1 text-xs font-medium ${colorClasses}`}>
      <span className="text-[10px] font-bold opacity-60 mr-0.5">{label}</span>
      {value}
      <span className="opacity-60">{unit}</span>
    </span>
  );
}

const DISH_TYPE_STYLES: Record<string, string> = {
  main:      'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  side:      'bg-amber-500/15 text-amber-400 border-amber-500/30',
  appetizer: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  salad:     'bg-green-500/15 text-green-400 border-green-500/30',
  soup:      'bg-teal-500/15 text-teal-400 border-teal-500/30',
  sauce:     'bg-red-500/15 text-red-400 border-red-500/30',
  dessert:   'bg-pink-500/15 text-pink-400 border-pink-500/30',
  drink:     'bg-sky-500/15 text-sky-400 border-sky-500/30',
  other:     'bg-zinc-700/50 text-zinc-400 border-zinc-600/50',
};

const MEAL_TIME_STYLES: Record<string, string> = {
  breakfast: 'bg-yellow-500/12 text-yellow-500/80 border-yellow-500/20',
  lunch:     'bg-orange-500/12 text-orange-500/80 border-orange-500/20',
  dinner:    'bg-violet-500/12 text-violet-400/80 border-violet-500/20',
};

const DISH_TYPE_LABELS: Record<string, string> = {
  main: 'Main', side: 'Side', appetizer: 'Appetizer', salad: 'Salad',
  soup: 'Soup', sauce: 'Sauce', dessert: 'Dessert', drink: 'Drink', other: 'Other',
};

export default function MenuItemCard({ item, targets, onAddToMeal }: MenuItemCardProps) {
  const [showRationale, setShowRationale] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const calOk   = item.estimated_calories <= targets.maxCalories;
  const protOk  = item.estimated_protein  >= targets.minProtein;
  const priceOk = item.price              <= targets.maxBudget;
  const isOptimal = calOk && protOk && priceOk;

  // All-day items have all 3 meal times — don't show individual tags in that case
  const allThreeMeals = item.meal_time?.length === 3;
  const mealTimesToShow = allThreeMeals ? [] : (item.meal_time ?? []);

  function handleAddToMeal() {
    onAddToMeal(item);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 900);
  }

  return (
    <article
      className={[
        'rounded-2xl border p-4 transition-all duration-300',
        isOptimal
          ? 'border-emerald-500/50 bg-emerald-950/20 optimal-glow'
          : 'border-zinc-800 bg-zinc-900',
      ].join(' ')}
    >
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Optimal badge */}
          {isOptimal && (
            <div className="mb-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400 tracking-wide uppercase">
                ✦ Optimal Selection
              </span>
            </div>
          )}

          {/* Category badges */}
          <div className="flex flex-wrap items-center gap-1 mb-1.5">
            {item.dish_type && (
              <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${DISH_TYPE_STYLES[item.dish_type] ?? DISH_TYPE_STYLES.other}`}>
                {DISH_TYPE_LABELS[item.dish_type] ?? item.dish_type}
              </span>
            )}
            {mealTimesToShow.map((t) => (
              <span key={t} className={`rounded-md border px-2 py-0.5 text-[10px] font-medium capitalize ${MEAL_TIME_STYLES[t] ?? ''}`}>
                {t}
              </span>
            ))}
          </div>

          {/* Item name */}
          <h3 className={`font-semibold text-sm leading-snug ${isOptimal ? 'text-white' : 'text-zinc-200'}`}>
            {item.name}
          </h3>

          {/* Description */}
          {item.description && (
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        {/* Price */}
        <div className="shrink-0 text-right">
          <span className={`text-base font-bold ${priceOk ? 'text-white' : 'text-red-400'}`}>
            ${Number(item.price).toFixed(2)}
          </span>
          {!priceOk && (
            <p className="text-[10px] text-red-500 mt-0.5 font-medium">over budget</p>
          )}
        </div>
      </div>

      {/* ── Macro pills ─────────────────────────────────────────────────────── */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <MacroPill label="cal" value={item.estimated_calories} unit="" passes={calOk} />
        <MacroPill label="P"   value={item.estimated_protein}  unit="g" passes={protOk} />
        <MacroPill label="C"   value={item.estimated_carbs}    unit="g" />
        <MacroPill label="F"   value={item.estimated_fat}      unit="g" />
      </div>

      {/* ── Gate failure hints ───────────────────────────────────────────────── */}
      {!isOptimal && (
        <div className="mt-2 flex flex-wrap gap-x-2 gap-y-0.5">
          {!calOk && (
            <span className="text-[10px] text-red-400/70 font-medium">
              +{item.estimated_calories - targets.maxCalories} cal over limit
            </span>
          )}
          {!protOk && (
            <span className="text-[10px] text-red-400/70 font-medium">
              {targets.minProtein - item.estimated_protein}g protein short
            </span>
          )}
          {!priceOk && (
            <span className="text-[10px] text-red-400/70 font-medium">
              ${(item.price - targets.maxBudget).toFixed(2)} over budget
            </span>
          )}
        </div>
      )}

      {/* ── Action row ───────────────────────────────────────────────────────── */}
      <div className="mt-3 flex items-center gap-3">
        {/* Add to meal button */}
        <button
          type="button"
          onClick={handleAddToMeal}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
            addedFlash
              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
              : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-emerald-500/50 hover:text-emerald-400 hover:bg-emerald-950/20'
          }`}
        >
          {addedFlash ? '✓ Added' : '+ Add to Meal'}
        </button>

        {/* Rationale toggle */}
        <button
          type="button"
          onClick={() => setShowRationale((p) => !p)}
          className="flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-300 transition-colors"
          aria-expanded={showRationale}
        >
          <span className={`transition-transform duration-200 ${showRationale ? 'rotate-180' : ''}`} aria-hidden="true">
            ▾
          </span>
          {showRationale ? 'Hide rationale' : 'Why these estimates?'}
        </button>
      </div>

      {/* ── Rationale panel ─────────────────────────────────────────────────── */}
      {showRationale && (
        <div className="mt-2 rounded-xl border border-zinc-700/50 bg-zinc-800/50 px-3.5 py-3">
          <p className="text-xs text-zinc-400 leading-relaxed">{item.estimation_rationale}</p>
        </div>
      )}
    </article>
  );
}
