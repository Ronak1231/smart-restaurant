import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MenuShowcase from "@/components/MenuShowcase";

export default function MenuPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-ink text-paper">
          <div className="max-w-4xl mx-auto px-6 py-16 text-center">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-saffron mb-3">
              100% Pure Vegetarian &middot; Fresh &amp; Authentic
            </p>
            <h1 className="font-display text-4xl md:text-5xl">Our Menu</h1>
            <p className="text-paper/70 mt-4 max-w-xl mx-auto">
              Discover our collection of authentic vegetarian dishes, pulled
              live from the kitchen&apos;s menu.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-16">
          <MenuShowcase />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
