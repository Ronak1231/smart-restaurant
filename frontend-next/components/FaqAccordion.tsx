"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

/** Accordion with smooth height transition (CSS grid-rows trick) and a rotating gold plus. */
export default function FaqAccordion({ items, dark = false }: { items: FaqItem[]; dark?: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className={`divide-y border-y ${dark ? "divide-paper/15 border-paper/15" : "divide-clay/20 border-clay/20"}`}>
      {items.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={i} className="group">
            <button
              onClick={() => setOpenIndex(open ? null : i)}
              aria-expanded={open}
              className="w-full flex items-center justify-between gap-4 py-6 text-left"
            >
              <span className={`font-display text-xl md:text-2xl transition-colors duration-500 ${open ? "text-saffron" : ""}`}>
                {item.question}
              </span>
              <span
                className={`shrink-0 w-9 h-9 rounded-full border border-saffron/50 flex items-center justify-center text-saffron transition-all duration-500 ease-smooth ${
                  open ? "rotate-45 bg-saffron text-ink" : "group-hover:bg-saffron/10"
                }`}
              >
                <Plus className="w-4 h-4" />
              </span>
            </button>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-700 ease-smooth ${
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className={`pb-7 max-w-3xl leading-relaxed ${dark ? "text-paper/70" : "text-ink/70"}`}>
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
