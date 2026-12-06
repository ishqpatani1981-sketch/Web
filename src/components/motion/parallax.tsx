"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { gsap, useGSAP } from "./gsap";

/**
 * Moves its content slower than the page as it scrolls past. The content is
 * oversized by `overscan` on each side so no edge ever shows. Pass a positioning
 * class ("relative" by default, or "absolute inset-0").
 */
export function Parallax({
  children,
  className,
  distance = 10,
}: {
  children: ReactNode;
  className?: string;
  /** Total travel as a percentage of the frame height. */
  distance?: number;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const overscan = distance / 2 + 1;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-parallax-layer]",
          { yPercent: -distance / 2 },
          {
            yPercent: distance / 2,
            ease: "none",
            scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: frame, dependencies: [distance] },
  );

  return (
    <div ref={frame} className={cn("overflow-hidden", className ?? "relative")}>
      <div data-parallax-layer="" className="absolute inset-x-0 will-change-transform" style={{ top: `-${overscan}%`, bottom: `-${overscan}%` }}>
        {children}
      </div>
    </div>
  );
}
