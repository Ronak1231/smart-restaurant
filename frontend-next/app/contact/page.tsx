import { Mail, Phone, Clock } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import PageHero from "@/components/PageHero";
import { IMG } from "@/lib/images";
import SiteFooter from "@/components/SiteFooter";
import ContactForm from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero eyebrow="We'd Love To Hear From You" title="Contact Us" image={IMG.interior} />

        <section className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-5 gap-12">
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-clay mt-0.5" />
              <div>
                <p className="font-medium">Phone</p>
                <p className="text-sm text-ink/70">+91 98500 11221</p>
                <p className="text-sm text-ink/70">For reservations &amp; orders</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-clay mt-0.5" />
              <div>
                <p className="font-medium">Email</p>
                <p className="text-sm text-ink/70">hello@tandoorandtable.demo</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-clay mt-0.5" />
              <div>
                <p className="font-medium">Hours</p>
                <p className="text-sm text-ink/70">Mon &ndash; Sun: 8:00 AM &ndash; 11:00 PM</p>
                <p className="text-sm text-ink/70">All days open, across all branches</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <ContactForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
