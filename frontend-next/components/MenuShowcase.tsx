"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, ApiError, onWaking } from "@/lib/api";
import { Food } from "@/lib/types";

export default function MenuShowcase() {
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const unsubscribe = onWaking(() => setWaking(true));
    api
      .getMenu()
      .then(setFoods)
      .catch((e: ApiError) => setError(e.message || "Could not load the menu."))
      .finally(() => setWaking(false));
    return unsubscribe;
  }, []);

  const grouped = useMemo(() => {
    if (!foods) return [];
    const byCategory = new Map<string, Food[]>();
    for (const f of foods) {
      const list = byCategory.get(f.category) || [];
      list.push(f);
      byCategory.set(f.category, list);
    }
    return Array.from(byCategory.entries());
  }, [foods]);

  if (waking && !error) {
    return (
      <p className="text-center py-16 text-clay">
        Waking up the kitchen&hellip; the server was idle and is starting back up, this can take up to a minute.
      </p>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="font-display text-xl">The kitchen isn&apos;t answering.</p>
        <p className="text-clay text-sm mt-2">{error}</p>
      </div>
    );
  }

  if (!foods) {
    return <p className="text-center py-16 text-clay">Loading the menu&hellip;</p>;
  }

  return (
    <div className="space-y-14">
      {grouped.map(([category, items]) => (
        <div key={category}>
          <h2 className="font-display text-2xl md:text-3xl border-b border-clay/15 pb-3 mb-6">
            {category}
          </h2>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
            {items.map((f) => (
              <div key={f.id} className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <span className={`${f.veg ? "veg-dot" : "nonveg-dot"} mt-1.5`} />
                  <div>
                    <p className="font-display text-lg leading-tight">{f.name}</p>
                    {f.description && (
                      <p className="text-sm text-ink/60 mt-1 max-w-md">{f.description}</p>
                    )}
                  </div>
                </div>
                <span className="font-mono text-sm text-clay whitespace-nowrap mt-1">
                  &#8377;{f.price.toFixed(0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="text-center pt-6 border-t border-clay/15">
        <p className="text-ink/70 mb-4">Ready to order?</p>
        <Link
          href="/order"
          className="inline-flex items-center rounded-card bg-saffron text-ink font-semibold px-6 py-3 hover:bg-saffron/90 transition-colors"
        >
          Order Now
        </Link>
      </div>
    </div>
  );
}
