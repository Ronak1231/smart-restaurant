import { PartyPopper, Utensils, Users2, Sparkle } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import PageHero from "@/components/PageHero";
import { IMG } from "@/lib/images";
import SiteFooter from "@/components/SiteFooter";
import BanquetInquiryForm from "@/components/BanquetInquiryForm";

const FEATURES = [
  {
    icon: Users2,
    title: "Flexible Seating",
    body: "Halls that comfortably seat anywhere from 20 to 150 guests, arranged to fit your event.",
  },
  {
    icon: Utensils,
    title: "Customised Menus",
    body: "Full satvik, Jain, or regular vegetarian menus tailored to your guests and occasion.",
  },
  {
    icon: PartyPopper,
    title: "Every Occasion",
    body: "Birthdays, engagements, weddings, anniversaries and corporate events, all handled in-house.",
  },
  {
    icon: Sparkle,
    title: "Full-Service Decor",
    body: "Table settings, lighting and thematic decor arranged alongside the catering.",
  },
];

export default function BanquetPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero eyebrow="Celebrate With Us" title="Banquet & Events" image={IMG.banquet}>
          Elegant banquet halls for weddings, birthdays, engagements and corporate gatherings &mdash; with a fully vegetarian menu.
        </PageHero>

        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
            {FEATURES.map((f) => (
              <div key={f.title} className="border border-clay/20 rounded-card p-6 bg-white/40">
                <f.icon className="w-7 h-7 text-sage" />
                <h3 className="font-display text-lg mt-4">{f.title}</h3>
                <p className="text-sm text-ink/70 mt-2 leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>

          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="font-display text-3xl">Request a Banquet Booking</h2>
              <p className="text-ink/70 mt-2">
                Tell us about your event and our banquet team will follow up
                with availability and pricing.
              </p>
            </div>
            <BanquetInquiryForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
