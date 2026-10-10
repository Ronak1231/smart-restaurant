"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Photo from "./fx/Photo";
import { IMG } from "@/lib/images";

const CUISINES = [
  { n: "01", title: "North Indian", blurb: "Slow-simmered gravies, charred tandoori breads and paneer done properly.", img: IMG.cuisines.north },
  { n: "02", title: "South Indian", blurb: "Crisp dosas, fluffy idlis and filter coffee, served the way mornings should be.", img: IMG.cuisines.south },
  { n: "03", title: "Indo-Chinese", blurb: "Wok-fired, bold and unapologetically moreish — entirely vegetarian.", img: IMG.cuisines.indochinese },
  { n: "04", title: "The Royal Thali", blurb: "A full banquet on one platter: curries, dals, breads, rice and sweets.", img: IMG.cuisines.thali },
  { n: "05", title: "Desserts & Sips", blurb: "Warm mithai, chilled kulfi and fresh-pressed juices to close the evening.", img: IMG.cuisines.dessert },
];

/** Horizontal pinned gallery on desktop (GSAP ScrollTrigger); swipeable snap-row on mobile. */
export default function CuisineGallery() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const dist = () => Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth);
      gsap.to(track.current, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => "+=" + dist(),
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray<HTMLElement>(".cz-img").forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: section.current,
              start: "top top",
              end: () => "+=" + dist(),
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} className="relative bg-ink text-paper overflow-hidden lg:h-screen lg:flex lg:items-center">
      <div className="absolute inset-0 bg-gradient-hero opacity-80" />
      <div
        ref={track}
        className="relative flex gap-6 lg:gap-10 px-6 lg:px-[7vw] py-20 lg:py-0 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar items-stretch lg:items-center w-full lg:w-max"
      >
        {/* Intro panel */}
        <div className="shrink-0 w-[82vw] sm:w-[60vw] lg:w-[34vw] snap-start flex flex-col justify-center lg:pr-10">
          <p className="ornament font-mono text-xs tracking-[0.3em] uppercase mb-5 w-fit">The Menu</p>
          <h2 className="font-display text-4xl md:text-6xl leading-[1.05]">
            Five ways to <span className="font-accent italic text-saffron">fall in love</span> with vegetarian.
          </h2>
          <p className="text-paper/65 mt-6 leading-relaxed max-w-md">
            One kitchen philosophy, many traditions. Scroll to wander through the table.
          </p>
          <Link href="/menu" className="mt-8 inline-flex items-center gap-2 text-saffron link-underline w-fit">
            See the full menu <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {CUISINES.map((c) => (
          <article
            key={c.n}
            className="group shrink-0 snap-start relative w-[78vw] sm:w-[52vw] lg:w-[26vw] h-[62vh] lg:h-[68vh] rounded-glass overflow-hidden gradient-border"
            data-cursor
          >
            <div className="absolute inset-0 bg-gradient-to-br from-forest to-ink" />
            <div className="absolute inset-y-0 -inset-x-[12%]">
              <Photo
                src={c.img}
                alt={c.title}
                className="cz-img w-full h-full object-cover transition-transform duration-[1200ms] ease-smooth group-hover:scale-110"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
            <span className="absolute top-5 left-6 font-display text-6xl text-outline">{c.n}</span>
            <div className="absolute bottom-0 inset-x-0 p-7 translate-y-3 group-hover:translate-y-0 transition-transform duration-700 ease-smooth">
              <h3 className="font-display text-3xl">{c.title}</h3>
              <p className="text-paper/70 text-sm mt-3 leading-relaxed max-w-xs opacity-80 group-hover:opacity-100 transition-opacity duration-500">
                {c.blurb}
              </p>
            </div>
          </article>
        ))}
        <div className="shrink-0 w-6 lg:w-[4vw]" />
      </div>
    </section>
  );
}
