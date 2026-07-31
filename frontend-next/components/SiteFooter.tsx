import Link from "next/link";
import { Leaf, Instagram, Facebook, Twitter } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="bg-ink text-paper mt-24">
      <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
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
        </div>

        <div>
          <h4 className="font-mono text-xs tracking-[0.15em] uppercase text-saffron mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2 text-sm text-paper/70">
            <li><Link href="/" className="hover:text-paper">Home</Link></li>
            <li><Link href="/menu" className="hover:text-paper">Menu</Link></li>
            <li><Link href="/about" className="hover:text-paper">About Us</Link></li>
            <li><Link href="/branches" className="hover:text-paper">Branches</Link></li>
            <li><Link href="/contact" className="hover:text-paper">Contact</Link></li>
            <li><Link href="/order" className="hover:text-paper">Order Now</Link></li>
          </ul>
        </div>

        <div>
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
        </div>

        <div>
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
                className="w-9 h-9 rounded-full border border-paper/15 flex items-center justify-center text-paper/70 hover:text-saffron hover:border-saffron/50 transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4" />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-paper/10 py-5 text-center text-xs text-paper/40">
        © {new Date().getFullYear()} Tandoor &amp; Table &mdash; demo site, all rights reserved.
      </div>
    </footer>
  );
}
