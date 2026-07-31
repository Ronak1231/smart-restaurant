"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Leaf } from "lucide-react";
import GlobalSearch from "./GlobalSearch";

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
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 text-paper transition-all duration-300 ${
        scrolled ? "glass-dark shadow-glass" : "bg-ink"
      }`}
    >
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

        <div className="hidden lg:flex items-center gap-1">
          <GlobalSearch />
          <Link
            href="/order"
            className="
group
relative
overflow-hidden
inline-flex
items-center
justify-center
rounded-2xl
px-6
py-3
ml-2
font-semibold
text-paper
bg-gradient-to-br
from-[#F6C66B]
via-[#D9A441]
to-[#A86F16]
shadow-[0_12px_30px_rgba(212,164,75,0.35)]
border
border-[#F9D88F]/30
transition-all
duration-500
hover:-translate-y-1
hover:scale-105
hover:shadow-[0_20px_45px_rgba(212,164,75,0.45)]
active:scale-95
"
          >
            <>
<span
className="
absolute
inset-0
translate-x-[-120%]
bg-gradient-to-r
from-transparent
via-white/25
to-transparent
group-hover:translate-x-[120%]
transition-transform
duration-700
"
/>

<span className="relative z-10 flex items-center gap-2">
Order Now
<span className="transition-transform duration-300 group-hover:translate-x-1">
→
</span>
</span>
</>
          </Link>
        </div>

        <div className="lg:hidden flex items-center gap-1">
          <GlobalSearch />
          <button
            className="p-2 -mr-2 text-paper"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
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
