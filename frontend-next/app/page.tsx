import Link from "next/link";
import { Leaf, Sparkles, Users, ArrowRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BranchesSection from "@/components/BranchesSection";
import FaqAccordion from "@/components/FaqAccordion";
import ContactForm from "@/components/ContactForm";
import { TESTIMONIALS } from "@/lib/testimonials";

const STATS = [
  { value: "100%", label: "Pure Vegetarian" },
  { value: "10+", label: "Years Experience" },
  { value: "150+", label: "Dishes" },
  { value: "5", label: "Branches in Pune" },
];

const PILLARS = [
  {
    icon: Leaf,
    title: "Rooted Recipes",
    body: "Recipes passed down and refined over the years, slow-cooked techniques and balanced spices that deliver honest, comforting flavours.",
  },
  {
    icon: Sparkles,
    title: "Conscious Quality",
    body: "We select seasonal, locally-sourced produce and run vegetarian-only kitchens so every plate meets our standard of purity and taste.",
  },
  {
    icon: Users,
    title: "Celebrating Community",
    body: "From weekday meals to weddings and corporate events, we build spaces for families and friends to gather with warmth and care.",
  },
];

const FAQS = [
  {
    question: "Where can I find a Tandoor & Table branch?",
    answer:
      "We have 5 locations across Pune: Kothrud, Viman Nagar, Baner, Magarpatta and Aundh. All branches serve the same 100% pure vegetarian menu. Visit the Branches page for addresses, phone numbers and directions.",
  },
  {
    question: "What type of vegetarian food do you serve?",
    answer:
      "Authentic Indian vegetarian cuisine — South Indian breakfast items, North Indian curries and breads, Indo-Chinese, veg thalis, Jain food and a full dessert and beverage menu.",
  },
  {
    question: "Do you offer Jain food?",
    answer:
      "Yes. We offer a dedicated Jain thali and Jain-friendly versions of several dishes, prepared without onion, garlic or root vegetables.",
  },
  {
    question: "Do you host banquets and private events?",
    answer:
      "Yes — our banquet halls are available for birthdays, engagements, weddings and corporate events, with customisable menus. See the Banquet page to send an inquiry.",
  },
  {
    question: "Can I order online?",
    answer:
      "Yes, use the Order Now page to browse the live menu, get an AI-assisted dish recommendation, and track your order status in real time.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative bg-ink text-paper overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 60% 70%, white 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          <div className="max-w-6xl mx-auto px-6 py-24 md:py-32 relative">
            <p className="font-mono text-xs tracking-[0.25em] uppercase text-saffron mb-4">
              Demo build &middot; inspired by Pune&apos;s pure-veg restaurants
            </p>
            <h1 className="font-display text-5xl md:text-7xl max-w-3xl leading-[1.05]">
              Pure Vegetarian.
              <br /> Rooted in Tradition.
            </h1>
            <p className="text-paper/70 mt-6 max-w-xl text-lg">
              Experience authentic vegetarian cuisine, crafted with care and
              served with warmth &mdash; across 5 branches in Pune.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-card bg-saffron text-ink font-semibold px-6 py-3 hover:bg-saffron/90 transition-colors"
              >
                View Menu <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/order"
                className="inline-flex items-center gap-2 rounded-card border border-paper/30 text-paper font-semibold px-6 py-3 hover:bg-paper/10 transition-colors"
              >
                Order Now
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-16 max-w-2xl">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="font-display text-3xl md:text-4xl text-saffron">{s.value}</p>
                  <p className="text-paper/60 text-sm mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Our story */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3">
              Our Story
            </p>
            <h2 className="font-display text-3xl md:text-4xl">
              A living tradition of pure vegetarian cooking
            </h2>
            <p className="text-ink/70 mt-4 leading-relaxed">
              Tandoor &amp; Table honours timeless recipes paired with modern
              hospitality. From a single kitchen to five welcoming branches
              across Pune, our mission has stayed the same: memorable meals
              that nourish body and soul, for everyday dining and life&apos;s
              biggest celebrations.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 mt-12">
            {PILLARS.map((p) => (
              <div key={p.title} className="border border-clay/20 rounded-card p-6 bg-white/40">
                <p.icon className="w-7 h-7 text-sage" />
                <h3 className="font-display text-xl mt-4">{p.title}</h3>
                <p className="text-sm text-ink/70 mt-2 leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Branches preview */}
        <section className="bg-white/40 border-y border-clay/10">
          <div className="max-w-6xl mx-auto px-6 py-20">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3">
                  Our Branches
                </p>
                <h2 className="font-display text-3xl md:text-4xl">Visit us across Pune</h2>
              </div>
              <Link
                href="/branches"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-clay hover:text-ink"
              >
                View all branches <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <BranchesSection limit={3} />
          </div>
        </section>

        {/* Testimonials */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3 text-center">
            What Our Customers Say
          </p>
          <h2 className="font-display text-3xl md:text-4xl text-center mb-12">
            Honest experiences of taste and hospitality
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="border border-clay/20 rounded-card p-6 bg-white/40">
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-9 h-9 rounded-full bg-sage/20 text-sage font-mono text-sm flex items-center justify-center">
                    {t.initials}
                  </span>
                  <p className="font-medium text-sm">{t.name}</p>
                </div>
                <p className="text-sm text-ink/70 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white/40 border-y border-clay/10">
          <div className="max-w-4xl mx-auto px-6 py-20">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3 text-center">
              Frequently Asked Questions
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-center mb-10">
              Common questions, answered
            </h2>
            <FaqAccordion items={FAQS} />
          </div>
        </section>

        {/* Contact teaser */}
        <section className="max-w-4xl mx-auto px-6 py-20">
          <div className="text-center mb-10">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3">
              Get In Touch
            </p>
            <h2 className="font-display text-3xl md:text-4xl">Send us a message</h2>
          </div>
          <ContactForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
