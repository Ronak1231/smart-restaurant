import Link from "next/link";
import { Leaf, Sparkles, Users, ArrowRight, Quote } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Hero from "@/components/Hero";
import CuisineGallery from "@/components/CuisineGallery";
import BranchesSection from "@/components/BranchesSection";
import FaqAccordion from "@/components/FaqAccordion";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import AnimatedStat from "@/components/AnimatedStat";
import SplitText from "@/components/fx/SplitText";
import Marquee from "@/components/fx/Marquee";
import TiltCard from "@/components/fx/TiltCard";
import Parallax from "@/components/fx/Parallax";
import Magnetic from "@/components/fx/Magnetic";
import { TESTIMONIALS } from "@/lib/testimonials";
import { IMG } from "@/lib/images";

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

const Eyebrow = ({ children, center = false }: { children: React.ReactNode; center?: boolean }) => (
  <p
    className={`ornament font-mono text-[11px] md:text-xs tracking-[0.3em] uppercase mb-4 text-gold-600 w-fit ${
      center ? "mx-auto" : ""
    }`}
  >
    {children}
  </p>
);

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />

        {/* Ribbon */}
        <Marquee
          items={["Pure Vegetarian", "Tandoor Fired", "Slow Cooked", "Seasonal & Local", "Jain Friendly", "Banquets & Events"]}
          className="bg-ink border-b border-saffron/20 py-6 font-display text-3xl md:text-5xl text-paper/90"
          itemClassName="mx-2"
        />

        {/* Our story */}
        <section className="relative max-w-6xl mx-auto px-6 py-24 md:py-32">
          <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
            <div>
              <Eyebrow>Our Story</Eyebrow>
              <SplitText
                as="h2"
                text="A living tradition of pure vegetarian cooking"
                accent={[4, 5, 6]}
                className="font-display text-4xl md:text-5xl leading-[1.1]"
              />
              <Reveal delay={150}>
                <p className="text-ink/70 mt-6 leading-relaxed text-lg">
                  Tandoor &amp; Table honours timeless recipes paired with modern hospitality. From a single
                  kitchen to five welcoming branches across Pune, our mission has stayed the same: memorable
                  meals that nourish body and soul, for everyday dining and life&apos;s biggest celebrations.
                </p>
                <div className="mt-8">
                  <Magnetic>
                    <Link href="/about" className="inline-flex items-center gap-2 text-ink font-medium link-underline">
                      Read our story <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Magnetic>
                </div>
              </Reveal>
            </div>

            {/* Overlapping parallax photos */}
            <Reveal from="scale" className="relative h-[480px] md:h-[580px]">
              <div className="absolute right-0 top-0 w-[72%] h-[78%] rounded-glass overflow-hidden shadow-glass-lg">
                <Parallax src={IMG.kitchen} alt="Chef at work in our kitchen" amount={10} />
              </div>
              <div className="absolute left-0 bottom-0 w-[55%] h-[52%] rounded-glass overflow-hidden shadow-glass-lg border-4 border-paper">
                <Parallax src={IMG.interior} alt="Our dining room" amount={14} />
              </div>
              <div className="absolute -z-10 -right-4 -bottom-4 w-[60%] h-[60%] rounded-glass border border-saffron/50" />
            </Reveal>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 mt-24">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 130}>
                <TiltCard className="h-full">
                  <div className="gradient-border rounded-glass p-8 bg-ink text-paper h-full">
                    <span className="inline-flex w-12 h-12 rounded-full border border-saffron/50 items-center justify-center">
                      <p.icon className="w-5 h-5 text-saffron" />
                    </span>
                    <h3 className="font-display text-2xl mt-6">{p.title}</h3>
                    <p className="text-sm text-paper/65 mt-3 leading-relaxed">{p.body}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Pinned horizontal cuisine gallery */}
        <CuisineGallery />

        {/* Kitchen band with stats */}
        <section className="relative overflow-hidden text-paper py-28 md:py-40">
          <Parallax src={IMG.dining} alt="" amount={18} />
          <div className="absolute inset-0 bg-ink/75" />
          <div className="relative max-w-5xl mx-auto px-6 text-center">
            <Quote className="w-10 h-10 text-saffron mx-auto mb-6" />
            <SplitText
              as="p"
              text="We don't cook to impress. We cook so you stay a little longer at the table."
              accent={[10, 11, 12, 13, 14, 15]}
              className="font-display text-3xl md:text-5xl leading-[1.2]"
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-16">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={i * 100}>
                  <div className="glass-dark rounded-glass py-6 px-4 hover-lift">
                    <AnimatedStat value={s.value} label={s.label} />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Branches preview */}
        <section>
          <div className="max-w-6xl mx-auto px-6 py-24 md:py-28">
            <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-12">
              <div>
                <Eyebrow>Our Branches</Eyebrow>
                <h2 className="font-display text-4xl md:text-5xl">Visit us across Pune</h2>
              </div>
              <Link
                href="/branches"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-clay hover:text-ink hover:gap-3 transition-all duration-500"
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
        <section className="relative bg-ink text-paper overflow-hidden">
          <div className="absolute inset-0 bg-gradient-hero" />
          <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-28">
            <Reveal className="text-center">
              <Eyebrow center>What Our Guests Say</Eyebrow>
              <h2 className="font-display text-4xl md:text-5xl mb-14">
                Honest words about <span className="font-accent italic text-saffron">taste &amp; hospitality</span>
              </h2>
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t, i) => (
                <Reveal key={t.name} delay={(i % 3) * 120}>
                  <TiltCard className="h-full" max={5}>
                    <div className="gradient-border rounded-glass p-7 glass-dark h-full">
                      <Quote className="w-6 h-6 text-saffron/70 mb-4" />
                      <p className="text-paper/80 leading-relaxed">{t.text}</p>
                      <div className="flex items-center gap-3 mt-6 pt-5 border-t border-paper/10">
                        <span className="w-10 h-10 rounded-full bg-gradient-saffron text-ink font-mono text-sm flex items-center justify-center">
                          {t.initials}
                        </span>
                        <p className="font-medium text-sm">{t.name}</p>
                      </div>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <div className="max-w-4xl mx-auto px-6 py-24 md:py-28">
            <Reveal className="text-center">
              <Eyebrow center>Frequently Asked</Eyebrow>
              <h2 className="font-display text-4xl md:text-5xl mb-12">Common questions, answered</h2>
            </Reveal>
            <Reveal delay={100}>
              <FaqAccordion items={FAQS} />
            </Reveal>
          </div>
        </section>

        {/* Contact teaser */}
        <section className="max-w-4xl mx-auto px-6 pb-12">
          <Reveal className="text-center mb-10">
            <Eyebrow center>Get In Touch</Eyebrow>
            <h2 className="font-display text-4xl md:text-5xl">Send us a message</h2>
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
