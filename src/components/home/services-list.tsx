"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { LUXE } from "@/components/motion/section-reveal";
import type { Service } from "@/content/services";
import type { PropertyImage } from "@/types/property";

type Row = Pick<Service, "id" | "title" | "summary"> & { image: PropertyImage };

/**
 * Services as an editorial index. On devices with a mouse, the photograph for the
 * row under the pointer follows it; on touch screens each row shows its photo.
 */
export function ServicesList({ rows }: { rows: Row[] }) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 26, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 180, damping: 26, mass: 0.6 });

  const onMove = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - bounds.left);
    y.set(event.clientY - bounds.top);
  };

  return (
    <div className="relative">
      <ul onPointerMove={onMove} onPointerLeave={() => setActive(null)} className="relative border-t border-line">
        {rows.map((row, i) => (
          <li key={row.id} className="border-b border-line" onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}>
            <Link
              href={`/services#${row.id}`}
              onFocus={() => setActive(null)}
              className="group/row grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-3 py-7 sm:gap-x-8 lg:grid-cols-[4rem_1.1fr_1.4fr_auto] lg:py-9"
            >
              <span className="eyebrow tabular text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-[clamp(1.9rem,3.4vw,3.25rem)] leading-none text-ink transition-[color,transform] duration-500 ease-[var(--ease-luxe)] group-hover/row:translate-x-2 group-hover/row:text-plum-700">
                {row.title}
              </span>
              <span className="col-span-3 col-start-1 row-start-2 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft lg:col-span-1 lg:col-start-3 lg:row-start-1">
                {row.summary}
              </span>
              <span
                aria-hidden="true"
                className="col-start-3 row-start-1 inline-flex h-12 w-12 items-center justify-center rounded-full border border-line-strong transition-colors duration-500 group-hover/row:border-plum-700 group-hover/row:bg-plum-700 group-hover/row:text-white lg:col-start-4"
              >
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <span className="relative col-span-3 row-start-3 block aspect-[16/9] overflow-hidden rounded-[2px] lg:hidden">
                <Image src={row.image.src} alt="" fill sizes="92vw" className="object-cover" placeholder={row.image.blurDataURL as `data:image/${string}`} />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {!reduceMotion ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 hidden h-[17rem] w-[13rem] lg:block"
          style={{ x: springX, y: springY, translateX: "-50%", translateY: "-50%" }}
        >
          <AnimatePresence>
            {active !== null ? (
              <motion.div
                key={rows[active].id}
                className="absolute inset-0 overflow-hidden rounded-[2px] shadow-2xl"
                initial={{ opacity: 0, scale: 0.85, clipPath: "inset(30% 0 30% 0)" }}
                animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0 0% 0)" }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.55, ease: LUXE }}
              >
                <Image src={rows[active].image.src} alt="" fill sizes="208px" className="object-cover" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </div>
  );
}
