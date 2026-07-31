"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Leaf } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/menu", label: "Menu" },
  { href: "/order", label: "Order Now" },
  { href: "/banquet", label: "Banquet" },
  { href: "/branches", label: "Branches" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-ink text-paper shadow-md shadow-black/10">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group" onClick={() => setOpen(false)}>
          <span className="flex items-center justify-center w-9 h-9 rounded-full bg-sage/20 border border-sage/40 group-hover:bg-sage/30 transition-colors">
            <Leaf className="w-5 h-5 text-sage" strokeWidth={2} />
          </span>
          <span className="font-display text-2xl leading-none">
            Tandoor &amp; Table
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                  active ? "text-saffron" : "text-paper/70 hover:text-paper"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-3 right-3 -bottom-1 h-0.5 bg-saffron rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <Link
            href="/order"
            className="inline-flex items-center rounded-card bg-saffron text-ink font-semibold text-sm px-5 py-2.5 hover:bg-saffron/90 transition-colors"
          >
            Order Now
          </Link>
        </div>

        <button
          className="lg:hidden p-2 -mr-2 text-paper"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-paper/10 bg-ink px-6 py-4 flex flex-col gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`py-2.5 text-sm font-medium border-b border-paper/5 ${
                  active ? "text-saffron" : "text-paper/80"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
