"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { Food, FoodInput } from "@/lib/types";
import MenuItemForm from "@/components/admin/MenuItemForm";

export default function MenuManagementPage() {
  const [items, setItems] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Food | null | "new">(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      const data = await adminApi.getFullMenu();
      setItems(data);
    } catch {
      setError("Couldn't load the menu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (data: FoodInput) => {
    setSubmitting(true);
    setError("");
    try {
      if (editing === "new") {
        await adminApi.addFood(data);
      } else if (editing) {
        await adminApi.updateFood(editing.id, data);
      }
      setEditing(null);
      await load();
    } catch {
      setError("Couldn't save that item. Check the fields and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStock = async (food: Food) => {
    setBusyId(food.id);
    try {
      await adminApi.toggleStock(food.id, !food.in_stock);
      await load();
    } catch {
      setError("Couldn't update stock status.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (food: Food) => {
    if (!confirm(`Remove "${food.name}" from the menu? This can't be undone.`)) return;
    setBusyId(food.id);
    try {
      await adminApi.deleteFood(food.id);
      await load();
    } catch {
      setError("Couldn't delete that item.");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = items.filter((i) =>
    `${i.name} ${i.category} ${i.cuisine}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="px-6 md:px-10 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
            {items.length} item{items.length !== 1 ? "s" : ""} on the books
          </p>
          <h1 className="font-display text-4xl mt-1">Menu</h1>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="px-4 py-2.5 text-sm font-medium bg-ink text-paper rounded-card hover:bg-ink/85"
        >
          + Add item
        </button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search menu…"
        className="mt-6 w-full max-w-sm border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron text-sm"
      />

      {error && <p className="text-chili text-sm mt-4">{error}</p>}

      {loading ? (
        <p className="text-clay mt-8">Loading…</p>
      ) : (
        <div className="mt-6 border border-clay/15 rounded-card overflow-hidden bg-white/40">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-clay/15 text-left">
                <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-clay/70">Item</th>
                <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-clay/70">Category</th>
                <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-clay/70">Price</th>
                <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-clay/70">Stock</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-clay/10 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-10 h-10 rounded object-cover border border-clay/15 shrink-0"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-clay/10 shrink-0" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={item.veg ? "veg-dot" : "nonveg-dot"} />
                          <span>{item.name}</span>
                        </div>
                        <p className="text-xs text-clay/60">{item.cuisine}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-clay">{item.category}</td>
                  <td className="px-4 py-3 font-mono">₹{item.price.toFixed(0)}</td>
                  <td className="px-4 py-3">
                    <button
                      disabled={busyId === item.id}
                      onClick={() => toggleStock(item)}
                      className={`text-xs font-mono uppercase px-2.5 py-1 rounded-full border disabled:opacity-40 ${
                        item.in_stock
                          ? "border-sage/40 text-sage bg-sage/10"
                          : "border-chili/40 text-chili bg-chili/10"
                      }`}
                    >
                      {item.in_stock ? "In stock" : "Out of stock"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => setEditing(item)}
                      className="text-xs font-medium text-clay hover:text-ink"
                    >
                      Edit
                    </button>
                    <button
                      disabled={busyId === item.id}
                      onClick={() => remove(item)}
                      className="text-xs font-medium text-chili hover:underline disabled:opacity-40"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-clay/60 text-sm">
                    No items match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <MenuItemForm
          initial={editing === "new" ? null : editing}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
          submitting={submitting}
        />
      )}
    </div>
  );
}
