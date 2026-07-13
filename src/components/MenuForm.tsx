'use client';

import { useState } from 'react';

interface MenuFormProps {
  onSubmit: (data: {
    restaurantName: string;
    locationOrVibe: string;
    rawMenuText: string;
  }) => Promise<void>;
  isLoading: boolean;
}

export default function MenuForm({ onSubmit, isLoading }: MenuFormProps) {
  const [restaurantName, setRestaurantName] = useState('');
  const [locationOrVibe, setLocationOrVibe] = useState('');
  const [rawMenuText, setRawMenuText] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurantName.trim() || !rawMenuText.trim()) return;
    onSubmit({ restaurantName, locationOrVibe, rawMenuText });
  }

  const isDisabled = isLoading || !restaurantName.trim() || !rawMenuText.trim();

  return (
    <section
      aria-label="Restaurant input"
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl shadow-black/30"
    >
      <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-4">
        Restaurant & Menu
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Restaurant Name */}
        <div className="space-y-1.5">
          <label htmlFor="restaurant-name" className="block text-xs font-medium text-zinc-400">
            Restaurant Name <span className="text-red-400">*</span>
          </label>
          <input
            id="restaurant-name"
            type="text"
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
            placeholder="e.g. Olive Garden, The Blue Hen Diner"
            disabled={isLoading}
            autoComplete="off"
            className="
              w-full rounded-xl border border-zinc-700 bg-zinc-800
              px-4 py-2.5 text-sm text-white placeholder-zinc-600
              focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            "
          />
        </div>

        {/* Vibe / Style */}
        <div className="space-y-1.5">
          <label htmlFor="location-vibe" className="block text-xs font-medium text-zinc-400">
            Style / Vibe
            <span className="ml-1.5 text-zinc-600 font-normal">(optional but improves accuracy)</span>
          </label>
          <input
            id="location-vibe"
            type="text"
            value={locationOrVibe}
            onChange={(e) => setLocationOrVibe(e.target.value)}
            placeholder="e.g. Casual Italian, Upscale Steakhouse, Fast Casual Mexican"
            disabled={isLoading}
            autoComplete="off"
            className="
              w-full rounded-xl border border-zinc-700 bg-zinc-800
              px-4 py-2.5 text-sm text-white placeholder-zinc-600
              focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            "
          />
        </div>

        {/* Raw Menu Text */}
        <div className="space-y-1.5">
          <label htmlFor="raw-menu-text" className="block text-xs font-medium text-zinc-400">
            Menu Text <span className="text-red-400">*</span>
            <span className="ml-1.5 text-zinc-600 font-normal">
              (paste from website, screenshot OCR, or type manually)
            </span>
          </label>
          <textarea
            id="raw-menu-text"
            value={rawMenuText}
            onChange={(e) => setRawMenuText(e.target.value)}
            placeholder={`Paste the menu here. For example:\n\nGrilled Salmon — $22.99\nServed with seasonal vegetables and rice pilaf.\n\nChicken Parmesan — $18.50\nBreaded chicken with marinara and mozzarella, served with pasta.`}
            rows={8}
            disabled={isLoading}
            className="
              w-full rounded-xl border border-zinc-700 bg-zinc-800
              px-4 py-3 text-sm text-white placeholder-zinc-600
              focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30
              disabled:opacity-50 disabled:cursor-not-allowed
              resize-y min-h-[160px]
              font-mono leading-relaxed
              transition-colors
            "
          />
          <p className="text-xs text-zinc-600">
            {rawMenuText.length > 0 ? `${rawMenuText.length.toLocaleString()} characters` : 'Any format works — names, descriptions, prices.'}
          </p>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={isDisabled}
          className="
            w-full rounded-xl py-3 px-6
            text-sm font-semibold text-white
            bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700
            disabled:opacity-40 disabled:cursor-not-allowed
            focus:outline-none focus:ring-2 focus:ring-emerald-500/50
            transition-all duration-150
            flex items-center justify-center gap-2.5
          "
        >
          {isLoading ? (
            <>
              <span className="spinner" aria-hidden="true" />
              <span>Analyzing Menu…</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">✦</span>
              Process Menu
            </>
          )}
        </button>
      </form>
    </section>
  );
}
