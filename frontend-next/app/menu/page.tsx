import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MenuShowcase from "@/components/MenuShowcase";
import Reveal from "@/components/Reveal";
import { Suspense } from "react";

export default function MenuPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative bg-gradient-hero text-paper overflow-hidden">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-saffron/10 blur-3xl animate-float pointer-events-none" />
          <div className="max-w-4xl mx-auto px-6 py-16 text-center relative">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-saffron mb-3 animate-fade-in">
              100% Pure Vegetarian &middot; Fresh &amp; Authentic
            </p>
            <h1 className="font-display text-4xl md:text-5xl animate-fade-up">Our Menu</h1>
            <p
              className="text-paper/70 mt-4 max-w-xl mx-auto animate-fade-up"
              style={{ animationDelay: "120ms" }}
            >
              Discover our collection of authentic vegetarian dishes, pulled
              live from the kitchen&apos;s menu.
            </p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-16">
          <Reveal>
            <Suspense fallback={<div className="text-center py-16 text-clay">Loading the menu&hellip;</div>}>
              <MenuShowcase />
            </Suspense>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
