"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitText from "./fx/SplitText";

/** Photographic page banner used by inner pages (About, Menu, Branches ...). */
export default function PageHero({
  eyebrow,
  title,
  children,
  image,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  image: string;
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".ph-img", { scale: 1.2 }, { scale: 1.02, duration: 3, ease: "power2.out" });
      gsap.to(".ph-bg", {
        yPercent: 20,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.from(".ph-fade", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.12, delay: 0.5, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-ink text-paper pt-36 pb-20 md:pt-44 md:pb-28">
      <div className="ph-bg absolute inset-x-0 -top-[10%] h-[120%]">
        <div className="absolute inset-0 bg-gradient-hero" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          className="ph-img w-full h-full object-cover"
          onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/60 to-ink/95" />
      <div className="relative max-w-4xl mx-auto px-6 text-center">
        <p className="ph-fade ornament justify-center font-mono text-[11px] md:text-xs tracking-[0.3em] uppercase mb-5 mx-auto w-fit">
          {eyebrow}
        </p>
        <SplitText
          as="h1"
          trigger="load"
          delay={0.1}
          text={title}
          className="font-display text-4xl sm:text-5xl md:text-6xl leading-tight"
        />
        {children && <div className="ph-fade mt-5 max-w-xl mx-auto text-paper/75 text-lg font-light">{children}</div>}
      </div>
    </section>
  );
}
