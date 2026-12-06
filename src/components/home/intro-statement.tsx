"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/components/motion/gsap";

/**
 * A statement whose words darken one by one as it scrolls through the viewport.
 * Words wait at half strength, which still reads at 3:1 for text this size.
 */
export function IntroStatement({ eyebrow, text, children }: { eyebrow: string; text: string; children?: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.5 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: scope.current, start: "top 78%", end: "bottom 52%", scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope },
  );

  return (
    <section id="intro" className="container-page scroll-mt-0 py-24 sm:py-32 lg:py-44">
      <div ref={scope} className="grid gap-10 lg:grid-cols-12">
        <p className="eyebrow text-plum-600 lg:col-span-3 lg:pt-4">{eyebrow}</p>
        <div className="lg:col-span-9">
          <p className="text-display-lg text-ink">
            {text.split(" ").map((word, i) => (
              <span key={i} data-word="">
                {word}{" "}
              </span>
            ))}
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}
