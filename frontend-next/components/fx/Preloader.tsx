"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { intro } from "@/lib/intro";

// Flip on at module load (client only) so hero effects know to wait.
if (
  typeof window !== "undefined" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  intro.playing = true;
}

/** Cinematic curtain shown on first load: monogram draws in, then curtain lifts. */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!intro.playing) {
      setGone(true);
      return;
    }
    const lenis = (window as any).__lenis;
    lenis?.stop();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          intro.playing = false;
          window.dispatchEvent(new Event("intro:done"));
          (window as any).__lenis?.start();
          setGone(true);
        },
      });
      tl.from(".pl-mark", { scale: 0.6, autoAlpha: 0, duration: 0.9, ease: "power3.out" })
        .from(".pl-word", { yPercent: 110, duration: 0.9, stagger: 0.12, ease: "power4.out" }, "-=0.5")
        .to(".pl-bar", { scaleX: 1, duration: 0.9, ease: "power2.inOut" }, "-=0.6")
        .to(".pl-content", { autoAlpha: 0, y: -20, duration: 0.45, ease: "power2.in" }, "+=0.1")
        .to(root.current, { yPercent: -100, duration: 1, ease: "power4.inOut" }, "-=0.1");
    }, root);
    return () => {
      ctx.revert();
      (window as any).__lenis?.start();
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[300] bg-ink flex items-center justify-center"
      aria-hidden
    >
      <div className="pl-content flex flex-col items-center text-paper">
        <div className="pl-mark w-16 h-16 rounded-full border border-saffron/70 flex items-center justify-center mb-6">
          <span className="font-display text-2xl text-saffron">T</span>
        </div>
        <div className="font-display text-3xl md:text-5xl flex gap-3 overflow-hidden">
          <span className="overflow-hidden inline-block">
            <span className="pl-word inline-block">Tandoor</span>
          </span>
          <span className="overflow-hidden inline-block">
            <span className="pl-word inline-block text-saffron">&amp;</span>
          </span>
          <span className="overflow-hidden inline-block">
            <span className="pl-word inline-block">Table</span>
          </span>
        </div>
        <div className="mt-8 h-px w-48 bg-paper/15 overflow-hidden">
          <div className="pl-bar h-full bg-saffron origin-left scale-x-0" />
        </div>
      </div>
    </div>
  );
}
