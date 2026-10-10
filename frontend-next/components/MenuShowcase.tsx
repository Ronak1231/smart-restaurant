"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X, ArrowRight } from "lucide-react";
import { api, ApiError, onWaking } from "@/lib/api";
import { Food } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import Reveal from "@/components/Reveal";
import FoodCard from "@/components/FoodCard";

function CardSkeleton() {
  return (
    <div className="rounded-glass overflow-hidden glass">
      <div className="skeleton h-44 w-full" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-3 w-full" />
      </div>
    </div>
  );
}

export default function MenuShowcase() {
  const searchParams = useSearchParams();
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waking, setWaking] = useState(false);
  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState("all");
  const { addItem } = useCart();

  useEffect(() => {
    const unsubscribe = onWaking(() => setWaking(true));
    api
      .getMenu()
      .then(setFoods)
      .catch((e: ApiError) => setError(e.message || "Could not load the menu."))
      .finally(() => setWaking(false));
    return unsubscribe;
  }, []);

  const categories = useMemo(() => {
    if (!foods) return [];
    return ["all", ...Array.from(new Set(foods.map((f) => f.category)))];
  }, [foods]);

  const filtered = useMemo(() => {
    if (!foods) return [];
    const q = query.trim().toLowerCase();
    return foods.filter(
      (f) =>
        (category === "all" || f.category === category) &&
        (!q ||
          f.name.toLowerCase().includes(q) ||
          (f.description || "").toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q))
    );
  }, [foods, category, query]);

  const grouped = useMemo(() => {
    const byCategory = new Map<string, Food[]>();
    for (const f of filtered) {
      const list = byCategory.get(f.category) || [];
      list.push(f);
      byCategory.set(f.category, list);
    }
    return Array.from(byCategory.entries());
  }, [filtered]);

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="font-display text-xl">The kitchen isn&apos;t answering.</p>
        <p className="text-clay text-sm mt-2">{error}</p>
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

      {/* Category chips */}
      <div className="flex flex-wrap gap-2 mb-10">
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
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-display text-lg">No dishes found</p>
          <p className="text-clay text-sm mt-2">Try a different search term or category.</p>
        </div>
      ) : (
        <div className="space-y-14">
          {grouped.map(([cat, items], gi) => (
            <Reveal key={cat} delay={Math.min(gi, 3) * 80}>
              <h2 className="font-display text-2xl md:text-3xl border-b border-clay/15 pb-3 mb-6">
                {cat}
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((f) => (
                  <FoodCard key={f.id} food={f} onAdd={() => addItem(f)} />
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      )}

      <div className="text-center pt-14 mt-4 border-t border-clay/15">
        <p className="text-ink/70 mb-4">Ready to order?</p>
        <Link
          href="/order"
          className="inline-flex items-center gap-2 rounded-card bg-gradient-saffron text-ink font-semibold px-6 py-3 shadow-glow hover:brightness-105 hover:-translate-y-0.5 transition-all duration-300"
        >
          Go to Order Page <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
