"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImageWipe } from "@/components/motion/reveal";
import { LUXE } from "@/components/motion/section-reveal";
import type { PropertyImage } from "@/types/property";

export interface Chapter {
  id: string;
  eyebrow: string;
  title: string;
  paragraphs: readonly string[];
  image: PropertyImage;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Text chapters scroll past a pinned photograph that dissolves to match the
 * chapter in the middle of the screen (large screens). On small screens each
 * chapter carries its own photograph.
 */
export function StickyChapters({ chapters }: { chapters: Chapter[] }) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const items = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const el of items.current) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-10">
      <div className="hidden lg:col-span-6 lg:block">
        <div className="sticky top-[calc(var(--header-h)+2rem)] h-[calc(100svh-var(--header-h)-4rem)] max-h-[48rem] overflow-hidden rounded-[2px] bg-plum-950">
          {chapters.map((c, i) => (
            <motion.div
              key={c.id}
              aria-hidden="true"
              className="absolute inset-0"
              initial={false}
              animate={{ opacity: i === active ? 1 : 0, scale: i === active || reduceMotion ? 1 : 1.07 }}
              transition={{ duration: reduceMotion ? 0 : 1.2, ease: LUXE }}
              style={{ zIndex: i === active ? 2 : 1 }}
            >
              <Image src={c.image.src} alt="" fill sizes="(min-width: 1024px) 46vw, 1px" className="object-cover" />
            </motion.div>
          ))}
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-5 bg-[linear-gradient(0deg,rgba(24,2,15,0.6),transparent)] px-7 pt-16 pb-6 text-white">
            <span className="tabular text-[0.75rem] font-semibold tracking-[0.2em]">
              {pad(active + 1)} <span className="text-white/70">/ {pad(chapters.length)}</span>
            </span>
            <span aria-hidden="true" className="relative h-px flex-1 bg-white/25">
              <motion.span
                className="absolute inset-y-0 left-0 origin-left bg-white"
                initial={false}
                animate={{ width: `${((active + 1) / chapters.length) * 100}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.9, ease: LUXE }}
              />
            </span>
            <span className="eyebrow text-white/80">{chapters[active]?.eyebrow}</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 lg:col-start-8">
        {chapters.map((c, i) => (
          <article
            key={c.id}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-index={i}
            aria-labelledby={`${c.id}-heading`}
            className="flex flex-col justify-center border-t border-line py-14 first:border-t-0 first:pt-0 lg:min-h-[78svh] lg:border-t-0 lg:py-20"
          >
            <ImageWipe className="mb-10 aspect-[4/3] overflow-hidden rounded-[2px] lg:hidden">
              <div className="relative h-full w-full">
                <Image src={c.image.src} alt="" fill sizes="(min-width: 1024px) 1px, 92vw" className="object-cover" />
              </div>
            </ImageWipe>
            <p className="eyebrow text-plum-600">
              <span className="tabular mr-3 text-ink-faint">{pad(i + 1)}</span>
              {c.eyebrow}
            </p>
            <h3 id={`${c.id}-heading`} className="text-display-md mt-5 max-w-[16ch]">
              {c.title}
            </h3>
            <div className="mt-7 space-y-5 text-[1.0625rem] leading-relaxed text-ink-soft">
              {c.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
