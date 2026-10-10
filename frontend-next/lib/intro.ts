/**
 * Tiny coordination layer so hero animations wait for the preloader curtain.
 * `intro.playing` is flipped on by <Preloader/> at module load and off when
 * the curtain finishes (it then fires the "intro:done" window event).
 */
export const intro = { playing: false };

export function whenIntroDone(cb: () => void): () => void {
  if (typeof window === "undefined" || !intro.playing) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener("intro:done", handler, { once: true });
  return () => window.removeEventListener("intro:done", handler);
}
