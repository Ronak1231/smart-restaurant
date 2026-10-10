"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { api, ApiError, onWaking } from "@/lib/api";
import { Food } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import FoodCard from "./FoodCard";

function CardSkeleton() {
  return (
    <div className="rounded-glass overflow-hidden glass">
      <div className="skeleton h-44 w-full" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-3 w-full" />
        <div className="flex items-center justify-between pt-2">
          <div className="skeleton h-5 w-12" />
          <div className="skeleton h-8 w-20 rounded-card" />
        </div>
      </div>
    </div>
  );
}

export default function MenuGrid() {
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waking, setWaking] = useState(false);
  const [category, setCategory] = useState<string>("all");
  const [vegOnly, setVegOnly] = useState(false);
  const [query, setQuery] = useState("");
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
    const q = query.trim().toLowerCase();
    return foods.filter(
      (f) =>
        (category === "all" || f.category === category) &&
        (!vegOnly || f.veg) &&
        (!q ||
          f.name.toLowerCase().includes(q) ||
          (f.description || "").toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q))
    );
  }, [foods, category, vegOnly, query]);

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

  const isLoading = !foods;

  return (
    <div>
      {waking && !error && (
        <p className="text-center text-sm text-clay mb-6">
          Waking up the kitchen&hellip; the server was idle and is starting back up, this can take up to a minute.
        </p>
      )}

      {/* Search */}
      <div className="relative mb-5">
        <Search className="w-4 h-4 text-clay absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dishes, categories, ingredients…"
          className="w-full glass rounded-card pl-11 pr-10 py-3 text-sm placeholder:text-clay/60 focus:outline-none focus:ring-2 focus:ring-saffron/50 transition-shadow"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-clay hover:text-ink"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category chips + veg toggle */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {(isLoading ? ["all"] : categories).map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 text-sm rounded-full border transition-all duration-300 ${
              category === c
                ? "bg-gradient-saffron text-ink border-transparent shadow-glow"
                : "border-clay/30 text-clay hover:border-ink hover:-translate-y-0.5"
            }`}
          >
            {c === "all" ? "All" : c}
          </button>
        ))}

        <label className="ml-auto flex items-center gap-2 text-sm text-clay cursor-pointer select-none">
          Veg only
          <span
            onClick={() => setVegOnly((v) => !v)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-300 ${
              vegOnly ? "bg-sage" : "bg-clay/25"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform duration-300 ${
                vegOnly ? "translate-x-4.5" : "translate-x-1"
              }`}
              style={{ transform: vegOnly ? "translateX(18px)" : "translateX(3px)" }}
            />
          </span>
        </label>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-display text-lg">No dishes found</p>
          <p className="text-clay text-sm mt-2">
            Try a different search term or clear your filters.
          </p>
        </div>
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
