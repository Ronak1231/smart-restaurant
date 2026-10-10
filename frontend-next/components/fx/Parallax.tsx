"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Photo from "./Photo";

/**
 * Scroll-scrubbed parallax photo. Parent must be `relative overflow-hidden`
 * with a size; the image is oversized and drifts inside it.
 */
export default function Parallax({
  src,
  alt = "",
  amount = 14,
  className = "",
}: {
  src: string;
  alt?: string;
  /** percentage the image travels (each way) */
  amount?: number;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = wrap.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { yPercent: -amount },
      {
        yPercent: amount,
        ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [amount]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-forest to-ink">
      <div
        ref={wrap}
        className="absolute left-0 right-0"
        style={{ top: `-${amount}%`, bottom: `-${amount}%` }}
      >
        <Photo src={src} alt={alt} className={`w-full h-full object-cover ${className}`} />
      </div>
    </div>
  );
}
