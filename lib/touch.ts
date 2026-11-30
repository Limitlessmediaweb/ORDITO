"use client";

/**
 * Telefono/tablet (puntatore non "fine"): scroll nativo, niente ScrollTrigger.
 * Le comparse usano IntersectionObserver e solo opacity/transform; i progressi di pagina
 * un listener di scroll passivo. Così niente misura né scrollTo durante lo scroll su iPhone.
 */
export const isTouch = () => typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches;

/** Chiama cb una volta quando l'elemento entra nello schermo. Restituisce la pulizia. */
export function onVisible(el: Element | null | undefined, cb: () => void, rootMargin = "0px 0px -12% 0px") {
  if (!el) return () => {};
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        cb();
      }
    },
    { rootMargin },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** Attivo mentre l'elemento passa sotto una linea al 6% dall'alto (come start/end "top 6%"/"bottom 6%"). */
export function onZone(el: Element | null | undefined, cb: (active: boolean) => void, rootMargin = "-6% 0px -94% 0px") {
  if (!el) return () => {};
  const io = new IntersectionObserver((entries) => entries.forEach((e) => cb(e.isIntersecting)), { rootMargin });
  io.observe(el);
  return () => io.disconnect();
}

/** Avanzamento della pagina (0..1) con listener passivo, un aggiornamento per frame. */
export function onScrollProgress(cb: (p: number) => void) {
  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    cb(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
  };
  const on = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", on);
    window.removeEventListener("resize", on);
  };
}
