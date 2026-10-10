"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Food } from "@/lib/types";

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  // Lazy-load the menu the first time the search is opened, not on every page load.
  useEffect(() => {
    if (!open || foods || loading) return;
    setLoading(true);
    api
      .getMenu()
      .then(setFoods)
      .catch((e: ApiError) => setError(e.message || "Could not load the menu."))
      .finally(() => setLoading(false));
  }, [open, foods, loading]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      const t = window.setTimeout(() => inputRef.current?.focus(), 50);
      return () => {
        document.body.style.overflow = "";
        window.clearTimeout(t);
      };
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    if (!foods) return [];
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return foods
      .filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          (f.description || "").toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [foods, query]);

  const goToMenu = (term: string) => {
    setOpen(false);
    router.push(`/menu?search=${encodeURIComponent(term)}`);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-paper/70 hover:text-paper transition-colors px-2.5 py-2"
        aria-label="Search the menu"
      >
        <Search className="w-[18px] h-[18px]" />
        <span className="hidden xl:inline text-sm">Search</span>
        <span className="hidden xl:inline text-[10px] font-mono text-paper/40 border border-paper/20 rounded px-1.5 py-0.5">
          ⌘K
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] bg-ink/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4 animate-fade-in"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl glass rounded-glass shadow-glass-lg overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-clay/15">
              <Search className="w-5 h-5 text-clay shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) goToMenu(query.trim());
                }}
                placeholder="Search menu items, categories, ingredients…"
                className="flex-1 bg-transparent text-ink placeholder:text-clay/50 focus:outline-none"
              />
              {loading && <Loader2 className="w-4 h-4 text-clay animate-spin shrink-0" />}
              <button
                onClick={() => setOpen(false)}
                className="text-clay hover:text-ink shrink-0"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto">
              {error && (
                <p className="text-chili text-sm px-4 py-6 text-center">{error}</p>
              )}

              {!error && loading && !foods && (
                <div className="px-4 py-3 space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="skeleton h-10 w-full" />
                  ))}
                </div>
              )}

              {!error && foods && query.trim() && results.length === 0 && (
                <div className="px-4 py-10 text-center">
                  <p className="font-display text-lg">No dishes match &ldquo;{query}&rdquo;</p>
                  <p className="text-clay text-sm mt-1">
                    Try a different word, or browse the full menu.
                  </p>
                </div>
              )}

              {!query.trim() && foods && !error && (
                <p className="text-clay text-sm px-4 py-6 text-center">
                  Start typing to search {foods.length} dishes across every category.
                </p>
              )}

              {results.length > 0 && (
                <ul className="py-2">
                  {results.map((f) => (
                    <li key={f.id}>
                      <button
                        onClick={() => goToMenu(f.name)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-clay/5 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={f.veg ? "veg-dot shrink-0" : "nonveg-dot shrink-0"} />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{f.name}</p>
                            <p className="text-xs text-clay truncate">{f.category}</p>
                          </div>
                        </div>
                        <span className="font-mono text-sm text-chili shrink-0">
                          ₹{f.price.toFixed(0)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {results.length > 0 && (
                <div className="px-4 py-3 border-t border-clay/10">
                  <button
                    onClick={() => goToMenu(query.trim())}
                    className="text-sm text-clay hover:text-ink underline underline-offset-2"
                  >
                    See all results on the Menu page &rarr;
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
