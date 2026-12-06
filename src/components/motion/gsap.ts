"use client";

/**
 * Single place where GSAP plugins are registered, so every component shares one
 * ScrollTrigger instance.
 */
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  // Mobile browsers resize the viewport as the address bar shows and hides;
  // recalculating on that would make pinned sections jump.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, useGSAP };

/** Matches the brand easing used by Framer Motion and CSS: cubic-bezier(0.22, 1, 0.36, 1). */
export const LUXE_EASE = "expo.out";
