"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Parallax for media at the very top of a page: it drifts down and eases in a
 * little as the page scrolls away. Driven by page scroll (not by where the element
 * sits), so nothing moves until the visitor scrolls.
 */
export function ScrollDrift({ children, className, distance = 140 }: { children: ReactNode; className?: string; distance?: number }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, distance]);
  const scale = useTransform(scrollY, [0, 900], [1, 1.06]);
  return (
    <motion.div aria-hidden="true" className={className} style={reduceMotion ? undefined : { y, scale }}>
      {children}
    </motion.div>
  );
}
