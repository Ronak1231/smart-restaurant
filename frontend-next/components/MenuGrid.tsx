"use client";

import { useEffect, useMemo, useState } from "react";
import { api, ApiError, onWaking } from "@/lib/api";
import { Food } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import FoodCard from "./FoodCard";

export default function MenuGrid() {
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waking, setWaking] = useState(false);
  const [category, setCategory] = useState<string>("all");
  const [vegOnly, setVegOnly] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const unsubscribe = onWaking(() => setWaking(true));
    api
      .getMenu()
      .then(setFoods)
      .catch((e: ApiError) => setError(e.message || "Could not reach the kitchen."))
      .finally(() => setWaking(false));
    return unsubscribe;
  }, []);

  const categories = useMemo(() => {
    if (!foods) return [];
    return ["all", ...Array.from(new Set(foods.map((f) => f.category)))];
  }, [foods]);

  const visible = useMemo(() => {
    if (!foods) return [];
    return foods.filter(
      (f) =>
        (category === "all" || f.category === category) &&
        (!vegOnly || f.veg)
    );
  }, [foods, category, vegOnly]);

  if (waking && !error) {
    return (
      <div className="text-center py-16">
        <p className="font-display text-xl">Waking up the kitchen…</p>
        <p className="text-clay text-sm mt-2">
          The server's been idle and is starting back up — this can take up to a minute.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="font-display text-xl">The kitchen isn&apos;t answering.</p>
        <p className="text-clay text-sm mt-2">{error}</p>
        <p className="text-clay text-xs mt-1">
          Check that the backend is running and NEXT_PUBLIC_API_BASE_URL is set correctly.
        </p>
      </div>
    );
  }

  if (!foods) {
    return <div className="text-center py-16 text-clay">Loading the menu…</div>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3 py-1.5 text-sm rounded-card border transition-colors ${
              category === c
                ? "bg-ink text-paper border-ink"
                : "border-clay/30 text-clay hover:border-ink"
            }`}
          >
            {c === "all" ? "All" : c}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm text-clay">
          <input
            type="checkbox"
            checked={vegOnly}
            onChange={(e) => setVegOnly(e.target.checked)}
            className="accent-sage"
          />
          Veg only
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="text-clay py-10 text-center">Nothing matches those filters right now.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((f) => (
            <FoodCard key={f.id} food={f} onAdd={() => addItem(f)} />
          ))}
        </div>
      )}
    </div>
  );
}
