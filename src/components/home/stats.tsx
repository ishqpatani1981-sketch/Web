"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { LUXE } from "@/components/motion/section-reveal";

export interface Stat {
  /** Number to count up to, or null for a figure shown as text (e.g. "100s"). */
  value: number | null;
  display: string;
  suffix?: string;
  label: string;
}

function Figure({ stat, delay }: { stat: Stat; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(stat.value ?? 0);
  const rounded = useTransform(count, (v) => Math.round(v).toLocaleString("en-GB"));

  // Start from zero once mounted in the browser; the server HTML shows the final figure.
  useEffect(() => {
    if (stat.value !== null && !reduceMotion) count.set(0);
  }, [count, stat.value, reduceMotion]);

  useEffect(() => {
    if (!inView || stat.value === null || reduceMotion) return;
    const controls = animate(count, stat.value, { duration: 1.8, ease: LUXE, delay });
    return () => controls.stop();
  }, [inView, count, stat.value, reduceMotion, delay]);

  return (
    <div ref={ref} className="border-t border-plum-700 pt-8">
      <p className="font-display tabular text-[clamp(4rem,8vw,7.5rem)] leading-none font-light text-plum-700">
        {stat.value !== null ? (
          <>
            <span className="sr-only">{stat.display}</span>
            <motion.span aria-hidden="true">{rounded}</motion.span>
            <span aria-hidden="true">{stat.suffix}</span>
          </>
        ) : (
          stat.display
        )}
      </p>
      <p className="mt-5 max-w-[22ch] text-[0.9375rem] leading-relaxed text-ink-soft">{stat.label}</p>
    </div>
  );
}

export function Stats({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-12 sm:grid-cols-3 sm:gap-8">
      {stats.map((s, i) => (
        <Figure key={s.label} stat={s} delay={i * 0.12} />
      ))}
    </div>
  );
}
