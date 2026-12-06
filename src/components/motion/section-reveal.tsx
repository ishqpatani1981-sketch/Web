"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export const LUXE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Fade-and-rise as a section scrolls into view (once). */
export function SectionReveal({
  children,
  className,
  delay = 0,
  y = 45,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, ease: LUXE, delay }}
    >
      {children}
    </motion.div>
  );
}
