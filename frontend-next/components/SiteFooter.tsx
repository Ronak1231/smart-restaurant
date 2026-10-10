"use client";

import { useState } from "react";
import Link from "next/link";
import { Instagram, Facebook, Twitter, ArrowRight, ArrowUp, Mail } from "lucide-react";
import Reveal from "./Reveal";
import Marquee from "./fx/Marquee";

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // Placeholder only — no newsletter backend exists yet.
    setSubscribed(true);
  };

  const toTop = () => {
    const lenis = (window as any).__lenis;
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const link = "link-underline inline-block hover:text-paper transition-colors";

  return (
    <footer className="relative bg-gradient-hero text-paper mt-24 overflow-hidden">
      <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-saffron/10 blur-3xl pointer-events-none" />

      <Marquee
        items={["Pure Vegetarian", "Tandoor Fired", "Slow Cooked", "Made With Devotion", "Seasonal & Local"]}
        className="border-y border-saffron/20 py-5 font-display text-2xl md:text-4xl text-outline"
        itemClassName="mx-2"
      />

      <Reveal className="max-w-6xl mx-auto px-6 pt-16 pb-10 border-b border-paper/10">
        <div className="glass-dark rounded-glass p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-3xl">
              Join the <span className="font-accent italic text-saffron">inner circle</span>
            </h3>
            <p className="text-paper/60 text-sm mt-2">
              New dishes, seasonal thalis and branch openings — straight to your inbox.
            </p>
          </div>
          {subscribed ? (
            <p className="text-saffron font-medium shrink-0">You&apos;re on the list — thank you!</p>
          ) : (
            <form onSubmit={subscribe} className="flex w-full md:w-auto gap-2 shrink-0">
              <div className="relative flex-1 md:w-72">
                <Mail className="w-4 h-4 text-paper/40 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-paper/10 border border-paper/15 rounded-full pl-10 pr-4 py-3 text-sm placeholder:text-paper/40 focus:outline-none focus:border-saffron/60 focus:ring-2 focus:ring-saffron/20"
                />
              </div>
              <button type="submit" className="btn-gold !py-3 !px-5 text-sm whitespace-nowrap">
                Subscribe <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </Reveal>

      <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 relative">
        <Reveal>
          <Link href="/" className="flex items-center gap-3 mb-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full border border-saffron/60">
              <span className="font-display text-lg text-saffron">T</span>
            </span>
            <span className="font-display text-2xl">Tandoor &amp; Table</span>
          </Link>
          <p className="text-paper/60 text-sm leading-relaxed max-w-xs">
            Serving authentic vegetarian cuisine with love and devotion since day one &mdash; a demo build
            inspired by Pune&apos;s pure-veg restaurant chains.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <h4 className="font-mono text-xs tracking-[0.2em] uppercase text-saffron mb-5">Quick Links</h4>
          <ul className="space-y-2.5 text-sm text-paper/70">
            <li><Link href="/" className={link}>Home</Link></li>
            <li><Link href="/menu" className={link}>Menu</Link></li>
            <li><Link href="/about" className={link}>About Us</Link></li>
            <li><Link href="/branches" className={link}>Branches</Link></li>
            <li><Link href="/contact" className={link}>Contact</Link></li>
            <li><Link href="/order" className={link}>Order Now</Link></li>
          </ul>
        </Reveal>

        <Reveal delay={160}>
          <h4 className="font-mono text-xs tracking-[0.2em] uppercase text-saffron mb-5">Specialties</h4>
          <ul className="space-y-2.5 text-sm text-paper/70">
            <li>North Indian Cuisine</li>
            <li>South Indian Delicacies</li>
            <li>Indo-Chinese (Veg)</li>
            <li>Jain Food Available</li>
            <li>Fresh Juices &amp; Desserts</li>
          </ul>
        </Reveal>

        <Reveal delay={240}>
          <h4 className="font-mono text-xs tracking-[0.2em] uppercase text-saffron mb-5">Follow Us</h4>
          <p className="text-paper/60 text-sm mb-4">Stay updated with our latest dishes and offers.</p>
          <div className="flex gap-3">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <span
                key={i}
                className="w-10 h-10 rounded-full border border-saffron/30 flex items-center justify-center text-paper/70 hover:text-ink hover:bg-saffron hover:-translate-y-1 transition-all duration-500 cursor-pointer"
              >
                <Icon className="w-4 h-4" />
              </span>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="border-t border-paper/10 py-5 px-6 flex items-center justify-between max-w-6xl mx-auto text-xs text-paper/40 relative">
        <span>© {new Date().getFullYear()} Tandoor &amp; Table &mdash; demo site, all rights reserved.</span>
        <button
          onClick={toTop}
          className="inline-flex items-center gap-2 text-saffron/80 hover:text-saffron transition-colors"
          aria-label="Back to top"
        >
          Back to top <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
}
