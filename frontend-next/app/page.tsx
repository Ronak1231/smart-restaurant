import Link from "next/link";
import { Leaf, Sparkles, Users, ArrowRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BranchesSection from "@/components/BranchesSection";
import FaqAccordion from "@/components/FaqAccordion";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import AnimatedStat from "@/components/AnimatedStat";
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
        <section className="relative bg-gradient-hero text-paper overflow-hidden">
          {/* floating accent blobs */}
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-saffron/10 blur-3xl animate-float pointer-events-none" />
          <div
            className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-sage/20 blur-3xl animate-float pointer-events-none"
            style={{ animationDelay: "1.5s" }}
          />
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 60% 70%, white 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          <div className="max-w-6xl mx-auto px-6 py-24 md:py-32 relative">
            <p className="font-mono text-xs tracking-[0.25em] uppercase text-saffron mb-4 animate-fade-in">
              Demo build &middot; inspired by Pune&apos;s pure-veg restaurants
            </p>
            <h1 className="font-display text-5xl md:text-7xl max-w-3xl leading-[1.05] animate-fade-up">
              Pure Vegetarian.
              <br /> Rooted in Tradition.
            </h1>
            <p
              className="text-paper/70 mt-6 max-w-xl text-lg animate-fade-up"
              style={{ animationDelay: "120ms" }}
            >
              Experience authentic vegetarian cuisine, crafted with care and
              served with warmth &mdash; across 5 branches in Pune.
            </p>
            <div
              className="flex flex-wrap gap-4 mt-8 animate-fade-up"
              style={{ animationDelay: "220ms" }}
            >
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-card bg-gradient-saffron text-ink font-semibold px-6 py-3 shadow-glow hover:brightness-105 hover:-translate-y-0.5 transition-all duration-300"
              >
                View Menu <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/order"
                className="inline-flex items-center gap-2 rounded-card glass-dark text-paper font-semibold px-6 py-3 hover:bg-paper/10 hover:-translate-y-0.5 transition-all duration-300"
              >
                Order Now
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-2xl">
              {STATS.map((s, i) => (
                <div
                  key={s.label}
                  className="glass-dark rounded-glass p-4 hover-lift animate-fade-up"
                  style={{ animationDelay: `${300 + i * 100}ms` }}
                >
                  <AnimatedStat value={s.value} label={s.label} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Our story */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <Reveal className="max-w-2xl">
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
          </Reveal>

          <div className="grid sm:grid-cols-3 gap-6 mt-12">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 120}>
                <div className="group relative gradient-border rounded-glass p-6 bg-white/50 glass hover-lift h-full">
                  <p.icon className="w-7 h-7 text-sage transition-transform duration-300 group-hover:scale-110" />
                  <h3 className="font-display text-xl mt-4">{p.title}</h3>
                  <p className="text-sm text-ink/70 mt-2 leading-relaxed">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Branches preview */}
        <section className="bg-white/40 border-y border-clay/10">
          <div className="max-w-6xl mx-auto px-6 py-20">
            <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3">
                  Our Branches
                </p>
                <h2 className="font-display text-3xl md:text-4xl">Visit us across Pune</h2>
              </div>
              <Link
                href="/branches"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-clay hover:text-ink hover:gap-2.5 transition-all"
              >
                View all branches <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>
            <Reveal delay={100}>
              <BranchesSection limit={3} />
            </Reveal>
          </div>
        </section>

        {/* Testimonials */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <Reveal className="text-center">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3">
              What Our Customers Say
            </p>
            <h2 className="font-display text-3xl md:text-4xl mb-12">
              Honest experiences of taste and hospitality
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={(i % 3) * 120}>
                <div className="gradient-border rounded-glass p-6 bg-white/50 glass hover-lift h-full">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-9 h-9 rounded-full bg-gradient-sage text-paper font-mono text-sm flex items-center justify-center">
                      {t.initials}
                    </span>
                    <p className="font-medium text-sm">{t.name}</p>
                  </div>
                  <p className="text-sm text-ink/70 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white/40 border-y border-clay/10">
          <div className="max-w-4xl mx-auto px-6 py-20">
            <Reveal className="text-center">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3">
                Frequently Asked Questions
              </p>
              <h2 className="font-display text-3xl md:text-4xl mb-10">
                Common questions, answered
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <FaqAccordion items={FAQS} />
            </Reveal>
          </div>
        </section>

        {/* Contact teaser */}
        <section className="max-w-4xl mx-auto px-6 py-20">
          <Reveal className="text-center mb-10">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage mb-3">
              Get In Touch
            </p>
            <h2 className="font-display text-3xl md:text-4xl">Send us a message</h2>
          </Reveal>
          <Reveal delay={100}>
            <ContactForm />
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
