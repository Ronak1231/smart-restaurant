"use client";

import { useState } from "react";
import Link from "next/link";
import { Leaf, Instagram, Facebook, Twitter, ArrowRight, Mail } from "lucide-react";
import Reveal from "./Reveal";

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // Placeholder only — no newsletter backend exists yet.
    setSubscribed(true);
  };

  return (
    <footer className="relative bg-gradient-hero text-paper mt-24 overflow-hidden">
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sage/15 blur-3xl pointer-events-none" />

      <Reveal className="max-w-6xl mx-auto px-6 pt-14 pb-10 border-b border-paper/10">
        <div className="glass-dark rounded-glass p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl">Get our latest offers</h3>
            <p className="text-paper/60 text-sm mt-1">
              New dishes, seasonal thalis and branch openings — straight to your inbox.
            </p>
          </div>
          {subscribed ? (
            <p className="text-sage font-medium shrink-0">You&apos;re on the list — thank you!</p>
          ) : (
            <form onSubmit={subscribe} className="flex w-full md:w-auto gap-2 shrink-0">
              <div className="relative flex-1 md:w-72">
                <Mail className="w-4 h-4 text-paper/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-paper/10 border border-paper/15 rounded-card pl-9 pr-3 py-2.5 text-sm placeholder:text-paper/40 focus:outline-none focus:ring-2 focus:ring-saffron/40"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-card bg-gradient-saffron text-ink font-semibold text-sm px-4 py-2.5 shadow-glow hover:brightness-105 hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap"
              >
                Subscribe <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </Reveal>

      <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 relative">
        <Reveal>
          <Link href="/" className="flex items-center gap-2 mb-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-sage/20 border border-sage/40">
              <Leaf className="w-4 h-4 text-sage" />
            </span>
            <span className="font-display text-xl">Tandoor &amp; Table</span>
          </Link>
          <p className="text-paper/60 text-sm leading-relaxed max-w-xs">
            Serving authentic vegetarian cuisine with love and devotion since day
            one &mdash; a demo build inspired by Pune&apos;s pure-veg restaurant
            chains.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <h4 className="font-mono text-xs tracking-[0.15em] uppercase text-saffron mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2 text-sm text-paper/70">
            <li><Link href="/" className="hover:text-paper hover:pl-1 transition-all inline-block">Home</Link></li>
            <li><Link href="/menu" className="hover:text-paper hover:pl-1 transition-all inline-block">Menu</Link></li>
            <li><Link href="/about" className="hover:text-paper hover:pl-1 transition-all inline-block">About Us</Link></li>
            <li><Link href="/branches" className="hover:text-paper hover:pl-1 transition-all inline-block">Branches</Link></li>
            <li><Link href="/contact" className="hover:text-paper hover:pl-1 transition-all inline-block">Contact</Link></li>
            <li><Link href="/order" className="hover:text-paper hover:pl-1 transition-all inline-block">Order Now</Link></li>
          </ul>
        </Reveal>

        <Reveal delay={160}>
          <h4 className="font-mono text-xs tracking-[0.15em] uppercase text-saffron mb-4">
            Specialties
          </h4>
          <ul className="space-y-2 text-sm text-paper/70">
            <li>North Indian Cuisine</li>
            <li>South Indian Delicacies</li>
            <li>Indo-Chinese (Veg)</li>
            <li>Jain Food Available</li>
            <li>Fresh Juices &amp; Desserts</li>
          </ul>
        </Reveal>

        <Reveal delay={240}>
          <h4 className="font-mono text-xs tracking-[0.15em] uppercase text-saffron mb-4">
            Follow Us
          </h4>
          <p className="text-paper/60 text-sm mb-4">
            Stay updated with our latest dishes and offers.
          </p>
          <div className="flex gap-3">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <span
                key={i}
                className="w-9 h-9 rounded-full glass-dark flex items-center justify-center text-paper/70 hover:text-saffron hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <Icon className="w-4 h-4" />
              </span>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="border-t border-paper/10 py-5 text-center text-xs text-paper/40 relative">
        © {new Date().getFullYear()} Tandoor &amp; Table &mdash; demo site, all rights reserved.
      </div>
    </footer>
  );
}
