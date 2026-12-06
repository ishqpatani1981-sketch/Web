"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { LUXE } from "@/components/motion/section-reveal";
import type { Testimonial } from "@/content/testimonials";

/**
 * One review at a time. Every review is laid out in the same grid cell so the
 * block keeps the height of the longest one and nothing below it jumps.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const go = (delta: number) => setIndex((i) => (i + delta + items.length) % items.length);

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Client reviews">
      <div className="grid">
        {items.map((t, i) => {
          const active = i === index;
          return (
            <motion.figure
              key={t.name}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}`}
              aria-hidden={!active}
              inert={!active}
              className="[grid-area:1/1]"
              initial={false}
              animate={
                active
                  ? { opacity: 1, y: 0, filter: "blur(0px)" }
                  : { opacity: 0, y: reduceMotion ? 0 : 16, filter: reduceMotion ? "blur(0px)" : "blur(6px)" }
              }
              transition={{ duration: active ? 0.9 : 0.45, ease: LUXE, delay: active ? 0.15 : 0 }}
            >
              <blockquote className="font-display text-[clamp(1.6rem,2.9vw,2.75rem)] leading-[1.2] font-light text-ink">
                <span aria-hidden="true" className="text-plum-400">“</span>
                {t.quote}
                <span aria-hidden="true" className="text-plum-400">”</span>
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <span aria-hidden="true" className="h-px w-10 bg-plum-700" />
                <span className="text-[0.9375rem] font-semibold text-ink">{t.name}</span>
              </figcaption>
            </motion.figure>
          );
        })}
      </div>

      <div className="mt-12 flex items-center gap-6">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous review"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-line-strong transition-colors hover:border-plum-700 hover:bg-plum-700 hover:text-white"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next review"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-line-strong transition-colors hover:border-plum-700 hover:bg-plum-700 hover:text-white"
        >
          <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <p className="eyebrow tabular text-ink-faint" aria-live="polite">
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}
