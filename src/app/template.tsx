"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { LUXE } from "@/components/motion/section-reveal";

// True until the first page has hydrated: the first page is never hidden behind an
// entrance animation, so it paints as soon as the HTML arrives.
let initialLoad = true;

/** Gentle fade-and-rise between pages on client-side navigation. */
export default function Template({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [animate] = useState(() => !initialLoad);
  useEffect(() => {
    initialLoad = false;
  }, []);
  return (
    <motion.div
      initial={animate ? (reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }) : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.25 : 0.7, ease: LUXE }}
    >
      {children}
    </motion.div>
  );
}
