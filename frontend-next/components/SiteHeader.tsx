"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { gsap } from "gsap";
import GlobalSearch from "./GlobalSearch";
import Magnetic from "./fx/Magnetic";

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
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);

  // Solid-glass after scroll; hide on scroll down, reveal on scroll up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 240 && y > lastY.current + 4 ? true : y < lastY.current - 4 ? false : hidden);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mobile overlay open/close animation + scroll lock
  useEffect(() => {
    const lenis = (window as any).__lenis;
    if (open) {
      lenis?.stop();
      document.body.style.overflow = "hidden";
      gsap.fromTo(
        overlay.current,
        { clipPath: "circle(0% at 90% 5%)" },
        { clipPath: "circle(150% at 90% 5%)", duration: 0.9, ease: "power3.inOut" }
      );
      gsap.fromTo(
        ".m-link",
        { y: 50, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.07, delay: 0.3, ease: "power3.out" }
      );
    } else {
      lenis?.start();
      document.body.style.overflow = "";
    }
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 text-paper transition-all duration-500 ease-smooth ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${scrolled ? "header-solid shadow-glass" : "bg-gradient-to-b from-ink/70 to-transparent"}`}
      >
        <div className={`max-w-7xl mx-auto px-6 flex items-center justify-between transition-all duration-500 ${scrolled ? "h-16" : "h-20"}`}>
          <Link href="/" className="flex items-center gap-3 group" onClick={() => setOpen(false)}>
            <span className="relative flex items-center justify-center w-10 h-10 rounded-full border border-saffron/60 group-hover:rotate-[360deg] group-hover:border-saffron transition-all duration-1000 ease-smooth">
              <span className="font-display text-lg text-saffron">T</span>
            </span>
            <span className="leading-none">
              <span className="block whitespace-nowrap font-display text-xl md:text-2xl tracking-wide">Tandoor &amp; Table</span>
              <span className="hidden xl:block whitespace-nowrap font-mono text-[9px] tracking-[0.35em] uppercase text-saffron/80 mt-1">
                Pure Vegetarian &middot; Fine Dining
              </span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
            {NAV_LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-active={active ? "true" : "false"}
                  className={`link-underline whitespace-nowrap text-[13px] tracking-[0.12em] uppercase transition-colors ${
                    active ? "text-saffron" : "text-paper/75 hover:text-paper"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <GlobalSearch />
            <Magnetic strength={0.25}>
              <Link href="/order" className="btn-gold whitespace-nowrap !py-2.5 !px-6 text-sm">
                Order Now <span aria-hidden>&rarr;</span>
              </Link>
            </Magnetic>
          </div>

          <div className="lg:hidden flex items-center gap-1">
            <GlobalSearch />
            <button
              className="p-2 -mr-2 text-paper relative z-[60]"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          ref={overlay}
          className="lg:hidden fixed inset-0 z-[55] bg-ink text-paper flex flex-col justify-center px-10"
          data-lenis-prevent
        >
          <div className="absolute inset-0 bg-gradient-hero" />
          <nav className="relative flex flex-col gap-2">
            {NAV_LINKS.map((link, i) => {
              const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`m-link flex items-baseline gap-4 font-display text-4xl py-1.5 ${
                    active ? "text-saffron" : "text-paper"
                  }`}
                >
                  <span className="font-mono text-xs text-saffron/60">0{i + 1}</span>
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <p className="m-link relative mt-10 font-mono text-[10px] tracking-[0.3em] uppercase text-paper/40">
            Open daily &middot; 8 AM &ndash; 11 PM
          </p>
        </div>
      )}
    </>
  );
}
