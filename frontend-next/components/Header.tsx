"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useCustomerAuth } from "@/lib/customer-auth-context";

export type Tab = "menu" | "recommend" | "cart" | "track" | "account";

const TABS: { id: Tab; label: string }[] = [
  { id: "menu", label: "Menu" },
  { id: "recommend", label: "AI Pick" },
  { id: "cart", label: "Cart" },
  { id: "track", label: "Track Order" },
  { id: "account", label: "Account" },
];

export default function Header({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
}) {
  const { count } = useCart();
  const { customer, status } = useCustomerAuth();

  return (
    <header className="bg-gradient-hero text-paper relative">
      <div className="relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-saffron/10 blur-3xl animate-float pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 pt-6 relative">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-paper/60 hover:text-paper transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to site
          </Link>
        </div>
        <div className="max-w-5xl mx-auto px-6 pt-4 pb-6 flex items-start justify-between gap-4 relative">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase animate-fade-in">
              100% pure vegetarian
            </p>
            <Link href="/">
              <h1 className="font-display text-5xl md:text-6xl mt-2 hover:opacity-90 animate-fade-up">
                Tandoor &amp; Table
              </h1>
            </Link>
            <p
              className="text-paper/70 mt-2 max-w-md animate-fade-up"
              style={{ animationDelay: "100ms" }}
            >
              Browse the menu, let the kitchen&apos;s AI pick your plate, and watch
              your order move from wok to window.
            </p>
          </div>
          {status === "authed" && customer && (
            <button
              onClick={() => onChange("account")}
              className="hidden sm:block text-right shrink-0 glass-dark rounded-glass px-4 py-2.5 hover:-translate-y-0.5 transition-transform duration-300"
            >
              <p className="text-xs text-paper/50">Signed in as</p>
              <p className="font-mono text-sm text-saffron">{customer.name}</p>
            </button>
          )}
        </div>
      </div>
      <nav className="sticky top-0 z-40 border-t border-paper/10 glass-dark">
        <div className="max-w-5xl mx-auto px-6 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`relative shrink-0 px-4 py-3 my-1.5 text-sm font-medium transition-all duration-300 ${
                active === t.id ? "text-ink" : "text-paper/70 hover:text-paper"
              }`}
            >
              {active === t.id && (
                <span className="absolute inset-0 rounded-full bg-gradient-saffron -z-10" />
              )}
              {t.label}
              {t.id === "cart" && count > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-chili text-paper text-[10px] w-4 h-4 align-middle animate-fade-in">
                  {count}
                </span>
              )}
              {t.id === "account" && status === "authed" && (
                <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-sage align-middle" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
