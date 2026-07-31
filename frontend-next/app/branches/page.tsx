import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BranchesSection from "@/components/BranchesSection";

export default function BranchesPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-ink text-paper">
          <div className="max-w-4xl mx-auto px-6 py-16 text-center">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-saffron mb-3">
              5 Locations Across Pune
            </p>
            <h1 className="font-display text-4xl md:text-5xl">Our Branches</h1>
            <p className="text-paper/70 mt-4 max-w-xl mx-auto">
              Each branch maintains the same commitment to quality, tradition
              and exceptional vegetarian cuisine.
            </p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-16">
          <BranchesSection />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
