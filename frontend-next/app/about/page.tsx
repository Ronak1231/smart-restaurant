import Link from "next/link";
import { Leaf } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const STATS = [
  { value: "5", label: "Branches in Pune" },
  { value: "150+", label: "Signature Dishes" },
  { value: "10+", label: "Years Serving" },
  { value: "100%", label: "Pure Vegetarian" },
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-ink text-paper">
          <div className="max-w-4xl mx-auto px-6 py-20 text-center">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-sage/20 border border-sage/40 mx-auto mb-6">
              <Leaf className="w-7 h-7 text-sage" />
            </span>
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-saffron mb-3">
              Since day one &middot; Demo Group
            </p>
            <h1 className="font-display text-4xl md:text-5xl">About Tandoor &amp; Table</h1>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-16">
          <p className="text-ink/80 leading-relaxed text-lg">
            Tandoor &amp; Table is one of Pune&apos;s most loved vegetarian
            restaurant brands in this demo &mdash; proudly serving the city
            across five branches. What began as a single kitchen has grown
            into a culinary journey built around purity, taste and
            tradition.
          </p>
          <p className="text-ink/80 leading-relaxed text-lg mt-4">
            Our menu features a delightful mix of North Indian, South Indian
            and Indo-Chinese cuisine, each crafted with authenticity and
            heart. Whether it&apos;s a comforting breakfast, a wholesome
            lunch or a soulful dinner, we bring people together with food
            that feels genuinely homemade.
          </p>
          <p className="text-ink/80 leading-relaxed text-lg mt-4">
            Beyond everyday dining, our banquet halls offer the perfect
            setting to celebrate life&apos;s special moments &mdash; from
            family gatherings and birthdays to engagements and corporate
            events.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-14 pt-10 border-t border-clay/15">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-3xl md:text-4xl text-chili">{s.value}</p>
                <p className="text-clay text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 mt-12 justify-center">
            <Link
              href="/menu"
              className="rounded-card bg-saffron text-ink font-semibold px-6 py-3 hover:bg-saffron/90 transition-colors"
            >
              Explore Menu
            </Link>
            <Link
              href="/banquet"
              className="rounded-card border border-ink text-ink font-semibold px-6 py-3 hover:bg-ink hover:text-paper transition-colors"
            >
              Book Banquet
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
