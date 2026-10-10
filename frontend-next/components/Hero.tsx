"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitText from "./fx/SplitText";
import Magnetic from "./fx/Magnetic";
import { IMG } from "@/lib/images";
import { whenIntroDone } from "@/lib/intro";

/** Full-screen cinematic hero: Ken-Burns crossfading photos, parallax, split-text headline. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let call: gsap.core.Tween | undefined;
    let offIntro: (() => void) | undefined;

    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>(".hero-slide");
      gsap.set(slides, { autoAlpha: 0 });
      gsap.set(slides[0], { autoAlpha: 1 });

      const show = (i: number, prev: number) => {
        const next = slides[i % slides.length];
        if (prev >= 0 && !reduced) {
          gsap.to(slides[prev % slides.length], { autoAlpha: 0, duration: 1.8, ease: "power2.inOut" });
          gsap.to(next, { autoAlpha: 1, duration: 1.8, ease: "power2.inOut" });
        }
        const img = next.querySelector("img");
        if (img && !reduced) gsap.fromTo(img, { scale: 1.18 }, { scale: 1.03, duration: 10, ease: "none" });
        if (!reduced) call = gsap.delayedCall(6.5, () => show(i + 1, i));
      };
      show(0, -1);

      if (!reduced) {
        // intro choreography (waits for preloader curtain)
        const q = gsap.utils.selector(root);
        const [eyebrow, sub, ctas, badge, cue] = [".hero-eyebrow", ".hero-sub", ".hero-cta", ".hero-badge", ".hero-cue"].map((s) => q(s));
        gsap.set([...eyebrow, ...sub, ...ctas, ...badge, ...cue], { autoAlpha: 0, y: 28 });
        offIntro = whenIntroDone(() => {
          gsap
            .timeline({ defaults: { ease: "power3.out" } })
            .to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.1)
            .to(sub, { autoAlpha: 1, y: 0, duration: 1 }, 0.9)
            .to(ctas, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 1.1)
            .to(badge, { autoAlpha: 1, y: 0, duration: 1 }, 1.3)
            .to(cue, { autoAlpha: 1, y: 0, duration: 0.9 }, 1.5);
        });

        // scroll parallax
        gsap.to(".hero-bg", {
          yPercent: 22,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-content", {
          yPercent: -18,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "70% top", scrub: true },
        });
      }
    }, root);

    return () => {
      call?.kill();
      offIntro?.();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink text-paper">
      {/* Photo stack */}
      <div className="hero-bg absolute inset-x-0 -top-[8%] h-[116%]">
        <div className="absolute inset-0 bg-gradient-hero" />
        {IMG.hero.map((src, i) => (
          <div key={i} className="hero-slide absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
            />
          </div>
        ))}
      </div>

      {/* Overlays: darken, warm tint, vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/45 to-ink" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ boxShadow: "inset 0 0 220px 40px rgba(0,0,0,0.55)" }}
      />

      {/* Content */}
      <div className="hero-content relative h-full max-w-6xl mx-auto px-6 flex flex-col justify-center pt-20">
        <p className="hero-eyebrow ornament font-mono text-[11px] md:text-xs tracking-[0.35em] uppercase mb-6 w-fit">
          Pune &middot; Est. a decade of devotion
        </p>
        <SplitText
          as="h1"
          trigger="load"
          delay={0.2}
          text={"Pure Vegetarian.\nFine Dining.\nRooted in Tradition."}
          accent={[4, 5, 6]}
          className="font-display text-[2.6rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] leading-[1.04] max-w-4xl"
        />
        <p className="hero-sub mt-7 max-w-xl text-lg md:text-xl text-paper/75 font-light leading-relaxed">
          Slow-cooked recipes, tandoor-fired breads and a candle-lit room to enjoy them in &mdash;
          authentic vegetarian cuisine across 5 branches.
        </p>
        <div className="flex flex-wrap gap-4 mt-10">
          <div className="hero-cta">
            <Magnetic>
              <Link href="/order" className="btn-gold">
                Reserve &amp; Order <ArrowRight className="w-4 h-4" />
              </Link>
            </Magnetic>
          </div>
          <div className="hero-cta">
            <Magnetic>
              <Link href="/menu" className="btn-ghost">
                Explore the Menu
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* Rotating seal */}
      <div className="hero-badge hidden md:block absolute right-10 lg:right-20 bottom-28">
        <div className="relative w-36 h-36">
          <svg viewBox="0 0 200 200" className="absolute inset-0 animate-spin-slow">
            <defs>
              <path id="seal" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
            </defs>
            <text fill="#C9A24B" fontSize="12" letterSpacing="4" fontFamily="Inter, sans-serif">
              <textPath href="#seal">PURE VEG · HAND-CRAFTED · SINCE DAY ONE · </textPath>
            </text>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-display text-4xl text-saffron">
            T&amp;T
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="hero-cue absolute left-1/2 -translate-x-1/2 bottom-8 flex flex-col items-center gap-2 text-paper/60">
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        <span className="relative block w-px h-12 bg-paper/20 overflow-hidden">
          <span className="absolute inset-0 bg-saffron animate-scrollcue" />
        </span>
      </div>
    </section>
  );
}
