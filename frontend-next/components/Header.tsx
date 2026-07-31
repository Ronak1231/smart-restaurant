"use client";

import Link from "next/link";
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
    <header className="bg-ink text-paper">
      <div className="max-w-5xl mx-auto px-6 pt-10 pb-6 flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
            100% pure vegetarian
          </p>
          <Link href="/">
            <h1 className="font-display text-5xl md:text-6xl mt-2 hover:opacity-90">
              Tandoor &amp; Table
            </h1>
          </Link>
          <p className="text-paper/70 mt-2 max-w-md">
            Browse the menu, let the kitchen&apos;s AI pick your plate, and watch
            your order move from wok to window.
          </p>
        </div>
        {status === "authed" && customer && (
          <button
            onClick={() => onChange("account")}
            className="hidden sm:block text-right shrink-0 hover:opacity-80"
          >
            <p className="text-xs text-paper/50">Signed in as</p>
            <p className="font-mono text-sm text-saffron">{customer.name}</p>
          </button>
        )}
      </div>
      <nav className="max-w-5xl mx-auto px-6 flex gap-1 border-t border-paper/10 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`relative shrink-0 px-4 py-3 text-sm font-medium transition-colors ${
              active === t.id
                ? "text-saffron"
                : "text-paper/60 hover:text-paper"
            }`}
          >
            {t.label}
            {t.id === "cart" && count > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-chili text-paper text-[10px] w-4 h-4 align-middle">
                {count}
              </span>
            )}
            {t.id === "account" && status === "authed" && (
              <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-sage align-middle" />
            )}
            {active === t.id && (
              <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-saffron" />
            )}
          </button>
        ))}
      </nav>
    </header>
  );
}
