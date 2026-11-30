"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { deferInit } from "@/lib/deferInit";
import { CAPI } from "@/lib/capi";
import CapoCard from "@/components/CapoCard";

/** Cap. 5 — Collezione: sei capi in scroll orizzontale. */
export default function Collezione() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    // creata nei momenti liberi dopo l'intro (vedi lib/deferInit)
    (_, contextSafe) =>
      deferInit(
        contextSafe!(() => {
          const q = gsap.utils.selector(root);
          const mm = gsap.matchMedia();
          // pin orizzontale solo con puntatore fine; su touch il binario scorre in orizzontale nativo (snap)
          mm.add(MQ.fine, () => {
            const track = q("[data-track]")[0] as HTMLElement;
            const dist = () => track.scrollWidth - innerWidth;
            const tween = gsap.to(track, {
              x: () => -dist(),
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: () => `+=${dist()}`,
                pin: q("[data-stage]")[0],
                scrub: 0.5,
                invalidateOnRefresh: true,
                anticipatePin: 1,
              },
            });
            // tastiera: il capo che riceve il focus viene portato in vista scorrendo la pagina
            const onFocus = (e: FocusEvent) => {
              const li = (e.target as HTMLElement).closest("li");
              const st = tween.scrollTrigger;
              if (!li || !st) return;
              const want = gsap.utils.clamp(0, dist(), li.offsetLeft - innerWidth * 0.3);
              window.scrollTo({
                top: st.start + (want / Math.max(1, dist())) * (st.end - st.start),
                behavior: "instant" as ScrollBehavior,
              });
            };
            track.addEventListener("focusin", onFocus);

            // il filo di cucitura sotto le card si "tira"
            gsap.fromTo(
              q("[data-seam]"),
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: root.current,
                  start: "top top",
                  end: () => `+=${dist()}`,
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
            return () => track.removeEventListener("focusin", onFocus);
          });
          mm.add(MQ.reduced, () => {
            gsap.set(q("[data-track]"), { x: 0 });
          });
        }),
      ),
    { scope: root },
  );

  return (
    <section ref={root} id="collezione" aria-labelledby="collezione-title" className="relative">
      <div data-stage className="relative flex h-svh flex-col justify-center overflow-hidden motion-reduce:h-auto motion-reduce:py-24 touch:h-auto touch:pb-20 touch:pt-8">
        <header className="px-4 pt-16 md:absolute md:left-10 md:top-24 md:px-0 md:pt-0 md:touch:static md:touch:px-10 md:touch:pt-16">
          <p className="tag text-filo-ink">Cap. 05</p>
          <h2 id="collezione-title" className="mt-2 font-display text-4xl uppercase leading-none md:text-6xl">
            Collezione
          </h2>
          <p className="tag mt-2 text-gesso-ink">6 capi · prezzi dimostrativi</p>
        </header>

        <ul
          data-track
          className="mt-6 flex w-max items-end gap-6 px-4 will-change-transform motion-reduce:w-full motion-reduce:flex-wrap md:mt-0 md:gap-12 md:pl-[34vw] md:pr-[12vw] touch:w-auto touch:snap-x touch:snap-mandatory touch:scroll-px-4 touch:overflow-x-auto touch:overscroll-x-contain touch:pb-6 md:touch:mt-10 md:touch:pl-10 md:touch:pr-10 md:touch:scroll-px-10"
        >
          {CAPI.map((c, i) => (
            <li key={c.slug} className="w-[74vw] shrink-0 touch:snap-start md:w-[min(28vw,48svh)] md:touch:w-[40vw]">
              <CapoCard capo={c} eager={i < 2} />
            </li>
          ))}
        </ul>
        <span
          data-seam
          aria-hidden="true"
          className="absolute bottom-8 left-0 h-px w-full origin-left border-t border-dashed border-filo md:bottom-10"
        />
      </div>
    </section>
  );
}
