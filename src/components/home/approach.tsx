"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { SectionReveal } from "@/components/motion/section-reveal";

/**
 * The page darkens from ivory to deep plum as this section arrives, while the
 * heading stays pinned beside the list on large screens. The text switches from
 * ink to white at the point where the background passes mid-tone, rather than
 * fading through the same grey as the background, so it stays readable throughout.
 */
export function Approach({ items, intro }: { items: ReadonlyArray<{ title: string; text: string }>; intro: string }) {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          section.current,
          { backgroundColor: "#faf8f6" },
          {
            backgroundColor: "#26041a",
            ease: "none",
            scrollTrigger: { trigger: section.current, start: "top 80%", end: "top 20%", scrub: true },
          },
        );
        // About halfway through the darkening above: ink and white both read at roughly 4:1 there.
        gsap.fromTo(
          section.current,
          { color: "#221a1f" },
          {
            color: "#ffffff",
            duration: 0.35,
            ease: "power1.out",
            scrollTrigger: { trigger: section.current, start: "top 49%", toggleActions: "play none none reverse" },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} aria-labelledby="approach-heading" className="on-dark bg-plum-900 py-28 text-white sm:py-36 lg:py-48">
      <div className="container-page grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            <p className="eyebrow opacity-70">Our approach</p>
            <h2 id="approach-heading" className="text-display-lg mt-5 max-w-[13ch]">
              A more personal approach to <em className="font-display italic">property.</em>
            </h2>
            <p className="mt-8 max-w-md text-[1.0625rem] leading-relaxed opacity-75">{intro}</p>
          </div>
        </div>
        <ol className="lg:col-span-6 lg:col-start-7">
          {items.map((item, i) => (
            <li key={item.title} className="border-t border-current/20 py-10 first:pt-10 lg:py-14">
              <SectionReveal y={30} delay={0.05}>
                <div className="grid grid-cols-[3rem_1fr] gap-4">
                  <span className="font-display tabular pt-1 text-xl opacity-70">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight">{item.title}</h3>
                    <p className="mt-4 max-w-lg text-[1rem] leading-relaxed opacity-75">{item.text}</p>
                  </div>
                </div>
              </SectionReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
