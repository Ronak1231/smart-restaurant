import SiteHeader from "@/components/SiteHeader";
import PageHero from "@/components/PageHero";
import { IMG } from "@/lib/images";
import SiteFooter from "@/components/SiteFooter";
import BranchesSection from "@/components/BranchesSection";

export default function BranchesPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero eyebrow="5 Locations Across Pune" title="Our Branches" image={IMG.dining}>
          Each branch maintains the same commitment to quality, tradition and exceptional vegetarian cuisine.
        </PageHero>

        <section className="max-w-6xl mx-auto px-6 py-16">
          <BranchesSection />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
