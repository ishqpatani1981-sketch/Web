"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Children, Fragment, type ReactNode } from "react";
import { LUXE } from "./section-reveal";

/**
 * Words slide up from behind a mask, one after another. Used for display headings.
 * Screen readers get the sentence once, from the visually hidden copy.
 */
export function MaskedText({
  text,
  as: Tag = "span",
  id,
  className,
  delay = 0,
  stagger = 0.06,
  trigger = "view",
}: {
  text: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** "mount" plays straight away (above the fold); "view" waits until scrolled into view. */
  trigger?: "mount" | "view";
}) {
  const reduceMotion = useReducedMotion();
  const words = text.split(" ");
  const variants: Variants = {
    hidden: { y: "110%" },
    shown: (i: number) => ({ y: "0%", transition: { duration: 1.05, ease: LUXE, delay: delay + i * stagger } }),
  };
  const animateProps =
    trigger === "mount" ? { animate: "shown" as const } : { whileInView: "shown" as const, viewport: { once: true, amount: 0.4 } };
  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden="true" initial={reduceMotion ? false : "hidden"} {...animateProps} className="block">
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            <span className="-mt-[0.06em] -mb-[0.2em] inline-block overflow-hidden pt-[0.06em] pb-[0.2em] align-bottom">
              <motion.span data-reveal="" custom={i} variants={variants} className="inline-block will-change-transform">
                {word}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Children rise in one after another as the group scrolls into view. */
export function Stagger({
  children,
  className,
  itemClassName,
  stagger = 0.09,
  y = 32,
  as = "div",
  itemAs = "div",
}: {
  children: ReactNode;
  className?: string;
  itemClassName?: string;
  stagger?: number;
  y?: number;
  /** Render as a list (each child becomes an <li>) instead of nested <div>s. */
  as?: "div" | "ul" | "ol";
  itemAs?: "div" | "li";
}) {
  const reduceMotion = useReducedMotion();
  const item: Variants = {
    hidden: { opacity: 0, y },
    shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: LUXE } },
  };
  const Container = as === "ul" ? motion.ul : as === "ol" ? motion.ol : motion.div;
  const Item = itemAs === "li" ? motion.li : motion.div;
  return (
    <Container
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.1 }}
      variants={{ hidden: {}, shown: { transition: { staggerChildren: stagger } } }}
    >
      {Children.map(children, (child) => (
        <Item data-reveal="" variants={item} className={itemClassName}>
          {child}
        </Item>
      ))}
    </Container>
  );
}

/**
 * An image (or any block) uncovered by a wipe, with a slow settle in scale.
 *
 * The clip is applied to an inner element: Chrome's IntersectionObserver takes an
 * element's own clip-path into account, so a fully clipped element would never
 * count as "in view" and the wipe would never start.
 */
export function ImageWipe({
  children,
  className,
  from = "bottom",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  from?: "bottom" | "left" | "right";
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  const hidden =
    from === "left" ? "inset(0% 100% 0% 0%)" : from === "right" ? "inset(0% 0% 0% 100%)" : "inset(100% 0% 0% 0%)";
  const clip: Variants = {
    hidden: { clipPath: hidden },
    shown: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.3, ease: LUXE, delay } },
  };
  const settle: Variants = {
    hidden: { scale: 1.18 },
    shown: { scale: 1, transition: { duration: 1.8, ease: LUXE, delay } },
  };
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.25 }}
    >
      <motion.div data-reveal="" variants={clip} className="h-full w-full">
        <motion.div data-reveal="" variants={settle} className="h-full w-full">
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Plain fade, for small supporting elements. */
export function Fade({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={reduceMotion ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

/** A hairline that draws itself from left to right as it scrolls into view. */
export function DrawnRule({ className, delay = 0 }: { className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      data-reveal=""
      className={className ?? "block h-px w-full origin-left bg-current"}
      initial={reduceMotion ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 1.4, ease: LUXE, delay }}
    />
  );
}
