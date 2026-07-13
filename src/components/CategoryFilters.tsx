'use client';

import type { CategoryFilters } from '@/lib/types';

interface CategoryFiltersProps {
  availableDishTypes: string[];
  availableMealTimes: string[];
  filters: CategoryFilters;
  onChange: (filters: CategoryFilters) => void;
  totalItems: number;
  visibleItems: number;
}

const DISH_TYPE_LABELS: Record<string, string> = {
  main: 'Main',
  side: 'Side',
  appetizer: 'Appetizer',
  salad: 'Salad',
  soup: 'Soup',
  sauce: 'Sauce',
  dessert: 'Dessert',
  drink: 'Drink',
  other: 'Other',
};

const DISH_TYPE_COLORS: Record<string, { active: string; idle: string }> = {
  main:      { active: 'bg-indigo-500/25 text-indigo-300 border-indigo-400/50',  idle: 'text-zinc-400 border-zinc-700 hover:border-indigo-500/40 hover:text-indigo-300' },
  side:      { active: 'bg-amber-500/20 text-amber-300 border-amber-400/50',    idle: 'text-zinc-400 border-zinc-700 hover:border-amber-500/40 hover:text-amber-300' },
  appetizer: { active: 'bg-orange-500/20 text-orange-300 border-orange-400/50', idle: 'text-zinc-400 border-zinc-700 hover:border-orange-500/40 hover:text-orange-300' },
  salad:     { active: 'bg-green-500/20 text-green-300 border-green-400/50',    idle: 'text-zinc-400 border-zinc-700 hover:border-green-500/40 hover:text-green-300' },
  soup:      { active: 'bg-teal-500/20 text-teal-300 border-teal-400/50',       idle: 'text-zinc-400 border-zinc-700 hover:border-teal-500/40 hover:text-teal-300' },
  sauce:     { active: 'bg-red-500/20 text-red-300 border-red-400/50',          idle: 'text-zinc-400 border-zinc-700 hover:border-red-500/40 hover:text-red-300' },
  dessert:   { active: 'bg-pink-500/20 text-pink-300 border-pink-400/50',       idle: 'text-zinc-400 border-zinc-700 hover:border-pink-500/40 hover:text-pink-300' },
  drink:     { active: 'bg-sky-500/20 text-sky-300 border-sky-400/50',          idle: 'text-zinc-400 border-zinc-700 hover:border-sky-500/40 hover:text-sky-300' },
  other:     { active: 'bg-zinc-600/50 text-zinc-300 border-zinc-500/50',       idle: 'text-zinc-500 border-zinc-700 hover:border-zinc-500 hover:text-zinc-300' },
};

const MEAL_TIME_COLORS: Record<string, { active: string; idle: string }> = {
  breakfast: { active: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/50', idle: 'text-zinc-400 border-zinc-700 hover:border-yellow-500/40 hover:text-yellow-300' },
  lunch:     { active: 'bg-orange-500/20 text-orange-300 border-orange-400/50', idle: 'text-zinc-400 border-zinc-700 hover:border-orange-500/40 hover:text-orange-300' },
  dinner:    { active: 'bg-violet-500/20 text-violet-300 border-violet-400/50', idle: 'text-zinc-400 border-zinc-700 hover:border-violet-500/40 hover:text-violet-300' },
};

const MEAL_TIME_ORDER = ['breakfast', 'lunch', 'dinner'];

function toggle(arr: string[], value: string): string[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

export default function CategoryFilters({
  availableDishTypes,
  availableMealTimes,
  filters,
  onChange,
  totalItems,
  visibleItems,
}: CategoryFiltersProps) {
  const hasActiveFilters = filters.dishTypes.length > 0 || filters.mealTimes.length > 0;
  const sortedMealTimes = [...availableMealTimes].sort(
    (a, b) => MEAL_TIME_ORDER.indexOf(a) - MEAL_TIME_ORDER.indexOf(b),
  );

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-3 shadow-xl shadow-black/30">
      {/* Header row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Filters
        </span>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => onChange({ dishTypes: [], mealTimes: [] })}
              className="text-[11px] text-emerald-500 hover:text-emerald-400 font-medium transition-colors"
            >
              Clear all
            </button>
          )}
          <span className="text-xs text-zinc-600">
            {visibleItems} / {totalItems} shown
          </span>
        </div>
      </div>

      {/* Dish type chips */}
      {availableDishTypes.length > 0 && (
        <div>
          <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-wider mb-2">
            Dish Type
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableDishTypes.map((type) => {
              const isActive = filters.dishTypes.includes(type);
              const colors = DISH_TYPE_COLORS[type] ?? DISH_TYPE_COLORS.other;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    onChange({ ...filters, dishTypes: toggle(filters.dishTypes, type) })
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
                    isActive ? colors.active : `bg-transparent ${colors.idle}`
                  }`}
                >
                  {DISH_TYPE_LABELS[type] ?? type}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Meal time chips */}
      {sortedMealTimes.length > 0 && (
        <div>
          <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-wider mb-2">
            Meal Time
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sortedMealTimes.map((time) => {
              const isActive = filters.mealTimes.includes(time);
              const colors = MEAL_TIME_COLORS[time] ?? { active: 'bg-zinc-600/50 text-zinc-300 border-zinc-500/50', idle: 'text-zinc-400 border-zinc-700' };
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() =>
                    onChange({ ...filters, mealTimes: toggle(filters.mealTimes, time) })
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium capitalize transition-all duration-150 ${
                    isActive ? colors.active : `bg-transparent ${colors.idle}`
                  }`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
