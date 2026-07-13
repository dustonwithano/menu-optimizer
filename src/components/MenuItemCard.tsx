'use client';

import { useState } from 'react';
import type { MenuItem, Targets } from '@/lib/types';

interface MenuItemCardProps {
  item: MenuItem;
  targets: Targets;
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
    <span
      className={`inline-flex items-center gap-0.5 rounded-lg px-2.5 py-1 text-xs font-medium ${colorClasses}`}
    >
      <span className="text-[10px] font-bold opacity-60 mr-0.5">{label}</span>
      {value}
      <span className="opacity-60">{unit}</span>
    </span>
  );
}

export default function MenuItemCard({ item, targets }: MenuItemCardProps) {
  const [showRationale, setShowRationale] = useState(false);

  // Evaluate each gate individually for per-pill coloring
  const calOk = item.estimated_calories <= targets.maxCalories;
  const protOk = item.estimated_protein >= targets.minProtein;
  const priceOk = item.price <= targets.maxBudget;
  const isOptimal = calOk && protOk && priceOk;

  return (
    <article
      className={[
        'rounded-2xl border p-4 transition-all duration-300',
        isOptimal
          ? 'border-emerald-500/50 bg-emerald-950/20 optimal-glow'
          : 'border-zinc-800 bg-zinc-900',
      ].join(' ')}
    >
      {/* ── Header row ──────────────────────────────────────────────────────── */}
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

          {/* Item name */}
          <h3
            className={`font-semibold text-sm leading-snug ${
              isOptimal ? 'text-white' : 'text-zinc-200'
            }`}
          >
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
          <span
            className={`text-base font-bold ${
              priceOk ? 'text-white' : 'text-red-400'
            }`}
          >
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
        <MacroPill label="P" value={item.estimated_protein} unit="g" passes={protOk} />
        <MacroPill label="C" value={item.estimated_carbs} unit="g" />
        <MacroPill label="F" value={item.estimated_fat} unit="g" />
      </div>

      {/* ── Gate failure hints ───────────────────────────────────────────────── */}
      {!isOptimal && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {!calOk && (
            <span className="text-[10px] text-red-400/70 font-medium">
              +{item.estimated_calories - targets.maxCalories} cal over limit
            </span>
          )}
          {!protOk && !calOk && <span className="text-[10px] text-zinc-700">·</span>}
          {!protOk && (
            <span className="text-[10px] text-red-400/70 font-medium">
              {targets.minProtein - item.estimated_protein}g protein short
            </span>
          )}
          {!priceOk && (!calOk || !protOk) && <span className="text-[10px] text-zinc-700">·</span>}
          {!priceOk && (
            <span className="text-[10px] text-red-400/70 font-medium">
              ${(item.price - targets.maxBudget).toFixed(2)} over budget
            </span>
          )}
        </div>
      )}

      {/* ── Rationale toggle ─────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setShowRationale((p) => !p)}
        className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-300 transition-colors"
        aria-expanded={showRationale}
      >
        <span
          className={`transition-transform duration-200 ${showRationale ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          ▾
        </span>
        {showRationale ? 'Hide AI rationale' : 'Why these estimates?'}
      </button>

      {showRationale && (
        <div className="mt-2 rounded-xl border border-zinc-700/50 bg-zinc-800/50 px-3.5 py-3">
          <p className="text-xs text-zinc-400 leading-relaxed">{item.estimation_rationale}</p>
        </div>
      )}
    </article>
  );
}
