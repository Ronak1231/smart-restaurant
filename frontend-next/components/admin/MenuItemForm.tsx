"use client";

import { useState, FormEvent } from "react";
import { Food, FoodInput } from "@/lib/types";

const CATEGORIES = ["Starter", "Main Course", "Bread", "Rice", "Side", "Dessert", "Beverage", "Snack", "Breakfast"];
const SPICE_LEVELS = ["mild", "medium", "spicy"];
const MEAL_TYPES = ["any", "breakfast", "lunch", "dinner"];

const emptyForm: FoodInput = {
  name: "",
  category: "Main Course",
  cuisine: "",
  price: 0,
  veg: true,
  spice_level: "medium",
  meal_type: "any",
  protein: "none",
  description: "",
  image_url: "",
  in_stock: true,
};

export default function MenuItemForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
}: {
  initial: Food | null;
  onSubmit: (data: FoodInput) => void;
  onCancel: () => void;
  submitting: boolean;
}) {
  const [form, setForm] = useState<FoodInput>(
    initial
      ? {
          name: initial.name,
          category: initial.category,
          cuisine: initial.cuisine,
          price: initial.price,
          veg: initial.veg,
          spice_level: initial.spice_level,
          meal_type: initial.meal_type,
          protein: initial.protein,
          description: initial.description,
          image_url: initial.image_url,
          in_stock: initial.in_stock,
        }
      : emptyForm
  );

  const set = <K extends keyof FoodInput>(key: K, value: FoodInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 bg-ink/60 flex items-center justify-center px-4 z-50">
      <div className="bg-paper rounded-card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="font-display text-2xl">{initial ? "Edit item" : "Add menu item"}</h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Cuisine</label>
              <input
                required
                value={form.cuisine}
                onChange={(e) => set("cuisine", e.target.value)}
                placeholder="North Indian"
                className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Price (₹)</label>
              <input
                required
                type="number"
                min={0}
                step="0.01"
                value={form.price}
                onChange={(e) => set("price", parseFloat(e.target.value) || 0)}
                className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Protein</label>
              <input
                value={form.protein}
                onChange={(e) => set("protein", e.target.value)}
                placeholder="paneer, chicken, none…"
                className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Spice level</label>
              <select
                value={form.spice_level}
                onChange={(e) => set("spice_level", e.target.value)}
                className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
              >
                {SPICE_LEVELS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Meal type</label>
              <select
                value={form.meal_type}
                onChange={(e) => set("meal_type", e.target.value)}
                className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
              className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">Image URL (optional)</label>
            <input
              value={form.image_url}
              onChange={(e) => set("image_url", e.target.value)}
              placeholder="https://…"
              className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
            />
            {form.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.image_url}
                alt="Preview"
                className="mt-2 w-full h-32 object-cover rounded-card border border-clay/15"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            )}
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.veg} onChange={(e) => set("veg", e.target.checked)} />
              Vegetarian
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.in_stock} onChange={(e) => set("in_stock", e.target.checked)} />
              In stock
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-clay hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-medium bg-saffron text-ink rounded-card hover:bg-saffron/90 disabled:opacity-50"
            >
              {submitting ? "Saving…" : initial ? "Save changes" : "Add item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
