"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import { LUXE } from "@/components/motion/section-reveal";
import { ButtonLink } from "@/components/ui/button";

const POSTER = "/video/hero-poster.webp";
const POSTER_SMALL = "/video/hero-poster-960.webp";

type Word = { text: string; italic?: boolean; order: number };
const LINES: Word[][] = [
  [{ text: "Find", order: 0 }, { text: "Your", order: 1 }, { text: "Place", order: 2 }, { text: "in", order: 3 }],
  [{ text: "Something", order: 4 }, { text: "Extraordinary.", italic: true, order: 5 }],
];
const HEADLINE = "Find Your Place in Something Extraordinary.";

/** Video only plays for visitors who haven't asked for reduced motion or reduced data. */
function subscribe(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function canPlayVideo() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return !saveData && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Hero({ forSale, toRent }: { forSale: number; toRent: number }) {
  preload(POSTER_SMALL, {
    as: "image",
    fetchPriority: "high",
    imageSrcSet: `${POSTER_SMALL} 960w, ${POSTER} 1920w`,
    imageSizes: "100vw",
  });

  const reduceMotion = useReducedMotion();
  const videoAllowed = useSyncExternalStore(subscribe, canPlayVideo, () => false);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // Gentle parallax as the hero scrolls away: media drifts down, copy lifts and fades.
  // The hero is the first thing on the page, so page scroll is all it needs.
  const { scrollY } = useScroll();
  const mediaY = useTransform(scrollY, [0, 1000], [0, 180]);
  const mediaScale = useTransform(scrollY, [0, 1000], [1.04, 1.12]);
  const copyY = useTransform(scrollY, [0, 1000], [0, -160]);
  const copyOpacity = useTransform(scrollY, [0, 650], [1, 0]);

  // Pause while the hero is off screen; resume when it returns (unless paused by the visitor).
  useEffect(() => {
    const el = video.current;
    if (!el || !section.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, [videoAllowed, userPaused]);

  const togglePause = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      setUserPaused(false);
      el.play().catch(() => {});
    } else {
      setUserPaused(true);
      el.pause();
    }
  };

  return (
    <section ref={section} aria-label="Introduction" className="on-dark relative isolate flex min-h-[max(38rem,100svh)] items-end overflow-hidden bg-plum-950 pt-[calc(var(--header-h)+2rem)] text-white">
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10 origin-top" style={reduceMotion ? undefined : { y: mediaY, scale: mediaScale }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- poster doubles as the LCP image; video is not supported by next/image */}
        <img
          src={POSTER}
          srcSet={`${POSTER_SMALL} 960w, ${POSTER} 1920w`}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {videoAllowed ? (
          <video
            ref={video}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? "opacity-100" : "opacity-0"}`}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            onPlaying={() => setPlaying(true)}
          >
            <source src="/video/hero-reel-v1-720.mp4" type="video/mp4" media="(max-width: 767px)" />
            <source src="/video/hero-reel-v1-1080.webm" type="video/webm" />
            <source src="/video/hero-reel-v1-1080.mp4" type="video/mp4" />
          </video>
        ) : null}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(24,2,15,0.25)_0%,rgba(24,2,15,0.05)_35%,rgba(24,2,15,0.55)_72%,rgba(24,2,15,0.86)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_85%,rgba(67,8,49,0.55),transparent_60%)]" />
      </motion.div>

      <motion.div
        className="container-page relative pb-28 sm:pb-32 lg:pb-36"
        style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
      >
        <motion.p
          className="eyebrow mb-6 text-white/75 sm:mb-8"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: LUXE, delay: 0.15 }}
        >
          Major Estates · Harrow
        </motion.p>

        <h1 className="text-display-2xl font-light">
          <span className="sr-only">{HEADLINE}</span>
          <span aria-hidden="true">
            {LINES.map((line, li) => (
              <span key={li} className="block">
                {line.map((word, wi) => {
                  const i = word.order;
                  return (
                    <span key={word.text}>
                      <span className="-mt-[0.08em] -mb-[0.22em] inline-block overflow-hidden pt-[0.08em] pb-[0.22em] align-bottom">
                        <motion.span
                          data-reveal=""
                          className={`inline-block will-change-transform ${word.italic ? "font-display italic text-plum-100" : ""}`}
                          initial={reduceMotion ? false : { y: "115%" }}
                          animate={{ y: "0%" }}
                          transition={{ duration: 1.2, ease: LUXE, delay: 0.25 + i * 0.075 }}
                        >
                          {word.text}
                        </motion.span>
                      </span>
                      {wi < line.length - 1 ? " " : null}
                    </span>
                  );
                })}
              </span>
            ))}
          </span>
        </h1>

        <div className="mt-8 flex flex-col gap-10 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: LUXE, delay: 0.95 }}
            className="max-w-xl"
          >
            <p className="text-[1.0625rem] leading-relaxed text-white/85 sm:text-lg">
              Discover exceptional properties and a more personal approach to property.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/properties" variant="light" size="lg">
                Explore Properties
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline-light" size="lg">
                Contact Our Team
              </ButtonLink>
            </div>
          </motion.div>

          <motion.dl
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.3 }}
            className="flex gap-10 text-white/80"
          >
            <div>
              <dt className="eyebrow text-white/55">For sale</dt>
              <dd className="font-display tabular mt-1 text-4xl text-white">{forSale}</dd>
            </div>
            <div>
              <dt className="eyebrow text-white/55">To rent</dt>
              <dd className="font-display tabular mt-1 text-4xl text-white">{toRent}</dd>
            </div>
          </motion.dl>
        </div>
      </motion.div>

      <a
        href="#intro"
        className="group/scroll absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-white/70 hover:text-white"
      >
        <span className="eyebrow text-[0.625rem]">Scroll</span>
        <span aria-hidden="true" className="relative block h-12 w-px overflow-hidden bg-white/25">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_2.2s_var(--ease-luxe)_infinite] bg-white motion-reduce:animate-none" />
        </span>
      </a>

      {videoAllowed ? (
        <button
          type="button"
          onClick={togglePause}
          className="absolute right-5 bottom-6 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/35 text-white/85 backdrop-blur-sm transition-colors hover:border-white hover:text-white sm:right-8"
          aria-label={userPaused ? "Play background video" : "Pause background video"}
        >
          {userPaused ? <Play aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} /> : <Pause aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
        </button>
      ) : null}
    </section>
  );
}
