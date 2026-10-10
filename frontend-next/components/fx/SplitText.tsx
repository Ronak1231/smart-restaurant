"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whenIntroDone } from "@/lib/intro";

type Props = {
  /** Text to split into words. Use "\n" for a manual line break. */
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  /** "load" animates after the preloader; "scroll" animates when scrolled into view */
  trigger?: "load" | "scroll";
  delay?: number;
  stagger?: number;
  /** words (by index) rendered with extra classes, e.g. gold italic */
  accent?: number[];
  accentClassName?: string;
};

/** Word-by-word masked rise (React Bits "SplitText" style, built on GSAP). */
export default function SplitText({
  text,
  className = "",
  as = "div",
  trigger = "scroll",
  delay = 0,
  stagger = 0.07,
  accent = [],
  accentClassName = "text-saffron italic font-accent",
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const Tag = as as any;
  const lines = text.split("\n");
  let idx = -1;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el) return;
    const inners = el.querySelectorAll(".word-inner");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(inners, { yPercent: 0 });
      return;
    }
    gsap.set(inners, { yPercent: 115, rotate: 4 });
    const play = () =>
      gsap.to(inners, {
        yPercent: 0,
        rotate: 0,
        duration: 1.1,
        delay,
        stagger,
        ease: "power4.out",
      });

    if (trigger === "load") {
      let tween: gsap.core.Tween | undefined;
      const off = whenIntroDone(() => (tween = play()));
      return () => {
        off();
        tween?.kill();
      };
    }
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: play,
    });
    return () => st.kill();
  }, [text, trigger, delay, stagger]);

  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\n/g, " ")}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(" ").map((w, wi) => {
            idx += 1;
            const isAccent = accent.includes(idx);
            return (
              <span key={wi}>
                <span className="word-mask">
                  <span className={`word-inner ${isAccent ? accentClassName : ""}`}>{w}</span>
                </span>
                {wi < line.split(" ").length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
