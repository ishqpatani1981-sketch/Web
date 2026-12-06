"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { MaskedText } from "@/components/motion/reveal";
import { PropertyCard } from "@/components/property/property-card";
import { TextLink } from "@/components/ui/button";
import type { PropertyCardData } from "@/types/property";

/**
 * Available listings in a horizontal gallery. On large screens the section pins and
 * vertical scrolling moves the gallery sideways; elsewhere it is a swipeable row.
 */
export function Showcase({ properties, total }: { properties: PropertyCardData[]; total: number }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current;
        if (!el) return;
        const distance = () => Math.max(0, el.scrollWidth - el.clientWidth);
        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (progress.current) progress.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} aria-labelledby="showcase-heading" className="relative overflow-hidden bg-paper lg:flex lg:h-svh lg:flex-col lg:justify-center">
      <div className="container-page flex flex-col gap-6 pt-20 pb-10 sm:flex-row sm:items-end sm:justify-between lg:pt-10 lg:pb-10">
        <div>
          <p className="eyebrow text-plum-600">Available now</p>
          <MaskedText as="h2" id="showcase-heading" text="A selection of homes on the market" className="text-display-lg mt-4 max-w-[20ch]" />
        </div>
        <TextLink href="/properties?status=available">View all {total} properties</TextLink>
      </div>

      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-[clamp(1.25rem,4.5vw,5rem)] pb-4 sm:gap-8 motion-safe:lg:snap-none motion-safe:lg:overflow-visible"
      >
        {properties.map((p, i) => (
          <div key={p.id} className="w-[82vw] flex-none snap-start sm:w-[58vw] lg:w-[32vw] xl:w-[27vw]">
            <p className="eyebrow tabular mb-4 text-ink-faint">
              {String(i + 1).padStart(2, "0")} <span className="text-line-strong">/ {String(properties.length).padStart(2, "0")}</span>
            </p>
            <PropertyCard property={p} sizes="(min-width: 1280px) 27vw, (min-width: 1024px) 32vw, (min-width: 640px) 58vw, 82vw" />
          </div>
        ))}
        <div className="flex w-[70vw] flex-none snap-start items-center sm:w-[40vw] lg:w-[24vw]">
          <Link
            href="/properties"
            className="group/all flex aspect-square w-full flex-col items-center justify-center gap-4 rounded-full border border-line-strong text-center transition-colors duration-500 hover:border-plum-700 hover:bg-plum-700 hover:text-white"
          >
            <span className="font-display text-3xl">See every property</span>
            <span className="eyebrow text-ink-faint group-hover/all:text-white/70">{total} listings</span>
          </Link>
        </div>
      </div>

      <div className="container-page mt-8 hidden lg:block motion-reduce:hidden">
        <div className="h-px w-full bg-line">
          <div ref={progress} className="h-px w-full origin-left scale-x-0 bg-plum-700" />
        </div>
      </div>
    </section>
  );
}
