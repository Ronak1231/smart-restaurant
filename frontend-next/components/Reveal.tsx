"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger delay in ms — handy inside a mapped list */
  delay?: number;
  /** HTML element to render, defaults to div */
  as?: keyof JSX.IntrinsicElements;
  /** Entrance direction */
  from?: "up" | "left" | "right" | "scale";
};

/**
 * GSAP + ScrollTrigger entrance: fades and glides in the first time the
 * element scrolls into view. Drop-in replacement for the old CSS Reveal.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
  from = "up",
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { opacity: 1 });
      return;
    }
    const start =
      from === "left"
        ? { x: -60 }
        : from === "right"
        ? { x: 60 }
        : from === "scale"
        ? { scale: 0.92 }
        : { y: 48 };
    const tween = gsap.fromTo(
      el,
      { opacity: 0, ...start },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 1.1,
        delay: delay / 1000,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, from]);

  const Tag = as as any;
  return (
    <Tag ref={ref} className={`reveal ${className}`}>
      {children}
    </Tag>
  );
}
