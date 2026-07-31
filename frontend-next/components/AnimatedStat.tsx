"use client";

import { useEffect, useRef, useState } from "react";

type AnimatedStatProps = {
  /** e.g. "150+", "100%", "5" — parsed to animate the numeric part */
  value: string;
  label: string;
};

export default function AnimatedStat({ value, label }: AnimatedStatProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    const match = value.match(/[\d.]+/);
    const target = match ? parseFloat(match[0]) : null;
    const prefix = match ? value.slice(0, match.index) : "";
    const suffix = match ? value.slice((match.index ?? 0) + match[0].length) : "";

    if (target === null || typeof IntersectionObserver === "undefined") {
      setDisplay(value);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);

          const duration = 1200;
          const start = performance.now();

          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = target * eased;
            const formatted = Number.isInteger(target)
              ? Math.round(current).toString()
              : current.toFixed(1);
            setDisplay(`${prefix}${formatted}${suffix}`);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={ref}>
      <p className="font-display text-3xl md:text-4xl text-saffron">{display}</p>
      <p className="text-paper/60 text-sm mt-1">{label}</p>
    </div>
  );
}
