import SiteHeader from "@/components/SiteHeader";
import PageHero from "@/components/PageHero";
import { IMG } from "@/lib/images";
import SiteFooter from "@/components/SiteFooter";
import MenuShowcase from "@/components/MenuShowcase";
import Reveal from "@/components/Reveal";
import { Suspense } from "react";

export default function MenuPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero eyebrow="100% Pure Vegetarian · Fresh & Authentic" title="Our Menu" image={IMG.kitchen}>
          Discover our collection of authentic vegetarian dishes, pulled live from the kitchen&apos;s menu.
        </PageHero>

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
