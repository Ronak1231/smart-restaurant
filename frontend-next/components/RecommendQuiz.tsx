"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Food, RecommendRequest } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import FoodCard from "./FoodCard";

const CUISINES = ["North Indian", "South Indian", "Chinese", "Continental"];
const SPICE = ["mild", "medium", "spicy"];
const MEAL = ["breakfast", "lunch", "dinner", "any"];

export default function RecommendQuiz() {
  const [prefs, setPrefs] = useState<RecommendRequest>({
    veg: null,
    cuisine: null,
    spice_level: null,
    meal_type: "any",
    budget: undefined,
    allergies: "",
  });
  const [results, setResults] = useState<Food[] | null>(null);
  const [cost, setCost] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addItem } = useCart();

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.recommend(prefs);
      setResults(res.recommended);
      setCost(res.estimated_cost);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Recommendation failed.");
    } finally {
      setLoading(false);
    }
  };

  const chip = (
    active: boolean,
    label: string,
    onClick: () => void
  ) => (
    <button
      key={label}
      onClick={onClick}
      className={`px-3 py-1.5 text-sm rounded-card border transition-colors ${
        active ? "bg-ink text-paper border-ink" : "border-clay/30 text-clay hover:border-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="max-w-2xl">
      <p className="text-clay text-sm mb-6">
        Answer a few quick questions and the kitchen&apos;s recommender will pick a plate for you.
      </p>

      <div className="space-y-5">
        <div>
          <p className="text-sm font-medium mb-2">Diet</p>
          <div className="flex gap-2">
            {chip(prefs.veg === true, "Veg", () => setPrefs((p) => ({ ...p, veg: true })))}
            {chip(prefs.veg === false, "Non-veg", () => setPrefs((p) => ({ ...p, veg: false })))}
            {chip(prefs.veg === null, "No preference", () => setPrefs((p) => ({ ...p, veg: null })))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">Cuisine</p>
          <div className="flex flex-wrap gap-2">
            {CUISINES.map((c) =>
              chip(prefs.cuisine === c, c, () =>
                setPrefs((p) => ({ ...p, cuisine: p.cuisine === c ? null : c }))
              )
            )}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">Spice level</p>
          <div className="flex gap-2">
            {SPICE.map((s) =>
              chip(prefs.spice_level === s, s, () =>
                setPrefs((p) => ({ ...p, spice_level: p.spice_level === s ? null : s }))
              )
            )}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">Meal</p>
          <div className="flex gap-2">
            {MEAL.map((m) =>
              chip(prefs.meal_type === m, m, () => setPrefs((p) => ({ ...p, meal_type: m })))
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm">
            Budget (₹, optional)
            <input
              type="number"
              min={0}
              value={prefs.budget ?? ""}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  budget: e.target.value ? Number(e.target.value) : undefined,
                }))
              }
              className="mt-1 w-full border border-clay/30 rounded-card px-3 py-2 bg-white/60"
              placeholder="e.g. 500"
            />
          </label>
          <label className="text-sm">
            Allergies (optional)
            <input
              type="text"
              value={prefs.allergies}
              onChange={(e) => setPrefs((p) => ({ ...p, allergies: e.target.value }))}
              className="mt-1 w-full border border-clay/30 rounded-card px-3 py-2 bg-white/60"
              placeholder="e.g. peanuts"
            />
          </label>
        </div>

        <button
          onClick={submit}
          disabled={loading}
          className="px-5 py-2.5 rounded-card bg-chili text-paper font-medium hover:bg-chili/90 disabled:opacity-50"
        >
          {loading ? "Thinking…" : "Get my recommendation"}
        </button>
      </div>

      {error && <p className="text-chili text-sm mt-4">{error}</p>}

      {results && (
        <div className="mt-10">
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-display text-xl">Picked for you</h3>
            <span className="font-mono text-sm text-clay">Est. total ₹{cost.toFixed(0)}</span>
          </div>
          {results.length === 0 ? (
            <p className="text-clay text-sm">
              Nothing matched exactly — try loosening a filter or two.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {results.map((f) => (
                <FoodCard key={f.id} food={f} onAdd={() => addItem(f)} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
