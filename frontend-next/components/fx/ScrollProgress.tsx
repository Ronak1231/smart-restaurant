"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/** Thin gold bar at the top of the viewport showing page scroll progress. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const set = gsap.quickSetter(bar.current!, "scaleX");
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      set(max > 0 ? window.scrollY / max : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-[120] pointer-events-none" aria-hidden>
      <div ref={bar} className="h-full origin-left bg-gradient-saffron scale-x-0" />
    </div>
  );
}
