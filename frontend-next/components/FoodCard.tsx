"use client";

import { useState } from "react";
import { Check, Flame, Plus } from "lucide-react";
import { Food } from "@/lib/types";

const SPICE_LABEL: Record<string, string> = {
  mild: "Mild",
  medium: "Medium",
  spicy: "Spicy",
};

const SPICE_FLAMES: Record<string, number> = {
  mild: 1,
  medium: 2,
  spicy: 3,
};

export default function FoodCard({
  food,
  onAdd,
}: {
  food: Food;
  onAdd: () => void;
}) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    if (!food.in_stock) return;
    onAdd();
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const flames = SPICE_FLAMES[food.spice_level] || 0;

  return (
    <div className="group relative rounded-glass overflow-hidden glass hover-lift flex flex-col">
      {/* Image */}
      <div className="relative img-zoom h-44 bg-clay/10">
        {food.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={food.image_url}
            alt={food.name}
            loading="lazy"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-clay/40 font-display text-sm">
            No photo yet
          </div>
        )}

        {/* gradient overlay for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent pointer-events-none" />

        {/* category badge */}
        <span className="absolute top-3 left-3 text-[11px] font-medium tracking-wide uppercase px-2.5 py-1 rounded-full glass-dark text-paper">
          {food.category}
        </span>

        {/* veg / non-veg badge */}
        <span className="absolute top-3 right-3 flex items-center justify-center w-6 h-6 rounded-md bg-paper/90 shadow-glass">
          <span className={food.veg ? "veg-dot" : "nonveg-dot"} />
        </span>

        {!food.in_stock && (
          <span className="absolute bottom-3 left-3 text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-chili text-paper">
            Out of stock
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg leading-tight">{food.name}</h3>
          {flames > 0 && (
            <span
              className="flex items-center gap-0.5 shrink-0 mt-0.5"
              title={SPICE_LABEL[food.spice_level]}
            >
              {Array.from({ length: flames }).map((_, i) => (
                <Flame key={i} className="w-3.5 h-3.5 text-chili fill-chili" />
              ))}
            </span>
          )}
        </div>
        <p className="text-xs text-clay mt-1">{food.cuisine}</p>
        {food.description && (
          <p className="text-sm text-ink/70 mt-2 flex-1 line-clamp-2">{food.description}</p>
        )}

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-clay/10">
          <span className="font-mono text-lg text-chili">₹{food.price.toFixed(0)}</span>
          <button
            onClick={handleAdd}
            disabled={!food.in_stock}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm rounded-card font-medium transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${
              justAdded
                ? "bg-sage text-paper"
                : "bg-gradient-saffron text-ink hover:brightness-105 hover:-translate-y-0.5 shadow-glow"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" /> Added
              </>
            ) : food.in_stock ? (
              <>
                <Plus className="w-4 h-4" /> Add
              </>
            ) : (
              "Out of stock"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
