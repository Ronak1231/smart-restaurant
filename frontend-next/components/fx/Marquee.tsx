import { Fragment } from "react";

/** Infinite scrolling ribbon of words separated by a gold diamond (React Bits "ScrollVelocity"-style strip). */
export default function Marquee({
  items,
  className = "",
  itemClassName = "",
}: {
  items: string[];
  className?: string;
  itemClassName?: string;
}) {
  const row = (
    <>
      {items.map((t, i) => (
        <Fragment key={i}>
          <span className={itemClassName}>{t}</span>
          <span className="text-saffron mx-8 md:mx-12 text-xl align-middle">&#9670;</span>
        </Fragment>
      ))}
    </>
  );
  return (
    <div className={`overflow-hidden whitespace-nowrap select-none ${className}`} aria-hidden>
      <div className="inline-flex animate-marquee hover:[animation-play-state:paused]">
        <div className="flex items-center shrink-0">{row}</div>
        <div className="flex items-center shrink-0">{row}</div>
      </div>
    </div>
  );
}
