'use client';

import type { Targets } from '@/lib/types';

interface TargetsBarProps {
  targets: Targets;
  onChange: (targets: Targets) => void;
}

// Slider configuration for each target gate
const SLIDER_CONFIG = {
  maxCalories: { min: 100, max: 3000, step: 25, label: 'Max Calories', unit: 'cal', color: 'sky' },
  minProtein:  { min: 0,   max: 200,  step: 5,  label: 'Min Protein',  unit: 'g',   color: 'violet' },
  maxBudget:   { min: 1,   max: 100,  step: 1,  label: 'Max Budget',   unit: '$',   color: 'amber' },
} as const;

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}

function SliderRow({ label, value, min, max, step, unit, onChange }: SliderRowProps) {
  const isCurrency = unit === '$';

  function clamp(v: number) {
    return Math.min(max, Math.max(min, isNaN(v) ? min : v));
  }

  const displayValue = isCurrency ? `$${value}` : `${value}${unit}`;

  return (
    <div className="space-y-2">
      {/* Label row */}
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-medium text-zinc-300 shrink-0">{label}</label>

        {/* Numeric input — synced with slider */}
        <div className="flex items-center gap-1 shrink-0">
          {isCurrency && <span className="text-zinc-500 text-sm font-medium">$</span>}
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            className="
              w-20 text-right rounded-lg border border-zinc-700 bg-zinc-800
              px-2 py-1 text-sm text-white font-mono
              focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30
              [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
            "
          />
          {!isCurrency && <span className="text-zinc-500 text-sm font-medium">{unit}</span>}
        </div>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label}: ${displayValue}`}
      />

      {/* Min/Max labels */}
      <div className="flex justify-between text-xs text-zinc-700 -mt-1">
        <span>{isCurrency ? `$${min}` : `${min}${unit}`}</span>
        <span>{isCurrency ? `$${max}` : `${max}${unit}`}</span>
      </div>
    </div>
  );
}

export default function TargetsBar({ targets, onChange }: TargetsBarProps) {
  function update<K extends keyof Targets>(key: K, value: number) {
    onChange({ ...targets, [key]: value });
  }

  return (
    <section
      aria-label="Optimization targets"
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl shadow-black/30"
    >
      <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-5">
        Optimization Targets
      </h2>

      <div className="space-y-6">
        <SliderRow
          label={SLIDER_CONFIG.maxCalories.label}
          value={targets.maxCalories}
          min={SLIDER_CONFIG.maxCalories.min}
          max={SLIDER_CONFIG.maxCalories.max}
          step={SLIDER_CONFIG.maxCalories.step}
          unit={SLIDER_CONFIG.maxCalories.unit}
          onChange={(v) => update('maxCalories', v)}
        />

        <div className="border-t border-zinc-800" />

        <SliderRow
          label={SLIDER_CONFIG.minProtein.label}
          value={targets.minProtein}
          min={SLIDER_CONFIG.minProtein.min}
          max={SLIDER_CONFIG.minProtein.max}
          step={SLIDER_CONFIG.minProtein.step}
          unit={SLIDER_CONFIG.minProtein.unit}
          onChange={(v) => update('minProtein', v)}
        />

        <div className="border-t border-zinc-800" />

        <SliderRow
          label={SLIDER_CONFIG.maxBudget.label}
          value={targets.maxBudget}
          min={SLIDER_CONFIG.maxBudget.min}
          max={SLIDER_CONFIG.maxBudget.max}
          step={SLIDER_CONFIG.maxBudget.step}
          unit={SLIDER_CONFIG.maxBudget.unit}
          onChange={(v) => update('maxBudget', v)}
        />
      </div>

      {/* Gate explanation */}
      <p className="mt-5 text-xs text-zinc-600 leading-relaxed border-t border-zinc-800 pt-4">
        Items passing all three gates — calories ≤ max, protein ≥ min, price ≤ budget — are
        highlighted as <span className="text-emerald-500 font-medium">Optimal Selections</span>.
      </p>
    </section>
  );
}
