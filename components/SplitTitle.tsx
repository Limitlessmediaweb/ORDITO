"use client";

import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { onVisible } from "@/lib/touch";

/** Titolo che entra lettera per lettera da una maschera di riga (SplitText). */
export default function SplitTitle({
  as: Tag = "h1",
  children,
  className,
  id,
  delay = 0.2,
}: {
  as?: "h1" | "h2";
  children: ReactNode;
  className?: string;
  id?: string;
  delay?: number;
}) {
  const root = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.fine, () => {
        const split = SplitText.create(root.current, { type: "lines,chars", mask: "lines", linesClass: "split-line" });
        gsap.from(split.chars, { yPercent: 110, duration: 1, stagger: 0.022, ease: "ago", delay });
        return () => split.revert();
      });
      // touch: niente SplitText (cambia l'altezza del titolo), solo opacity/transform
      mm.add(MQ.touch, () => {
        gsap.set(root.current, { autoAlpha: 0, y: 30 });
        return onVisible(root.current, () => gsap.to(root.current, { autoAlpha: 1, y: 0, duration: 1, ease: "ago", delay }), "0px");
      });
    },
    { scope: root },
  );
  if (Tag === "h2")
    return (
      <h2 ref={root} id={id} className={className}>
        {children}
      </h2>
    );
  return (
    <h1 ref={root} id={id} className={className}>
      {children}
    </h1>
  );
}
