"use client";

import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, Images, LayoutPanelTop, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import mediaLoader from "@/lib/image-loader";
import type { PropertyImage } from "@/types/property";

type Slide = PropertyImage & { kind: "photo" | "floorplan" };

const OPEN_EVENT = "property-gallery:open";

/** Opens the gallery viewer from anywhere on the listing page, e.g. the floorplan section. */
export function OpenGalleryButton({
  index,
  className,
  children,
  label,
}: {
  index: number;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { index } }))}
    >
      {children}
    </button>
  );
}

/** Where each of the first five photos sits in the desktop mosaic, by number of photos. */
function tileClass(i: number, count: number): string {
  if (count === 1) return "md:col-span-4 md:row-span-2";
  if (count === 2) return "md:col-span-2 md:row-span-2";
  if (count <= 4) return i === 0 ? "md:col-span-2 md:row-span-2" : i <= 2 ? "md:col-span-2" : "md:hidden";
  return i === 0 ? "md:col-span-2 md:row-span-2" : i <= 4 ? "" : "md:hidden";
}

function tileSizes(i: number, count: number): string {
  if (count === 1) return "(min-width: 768px) 92vw, 100vw";
  if (i === 0 || count === 2) return "(min-width: 768px) 46vw, 100vw";
  return count <= 4 ? "(min-width: 768px) 46vw, 100vw" : "(min-width: 768px) 23vw, 100vw";
}

const slideVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction === 0 ? 0 : direction > 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction === 0 ? 0 : direction > 0 ? -60 : 60 }),
};

/**
 * Listing photos: a mosaic on larger screens and a swipeable strip on phones, both
 * opening a full-screen viewer (native <dialog>: focus is kept inside and Escape
 * closes it). Images are never shown larger than the size they were published at.
 */
export function PropertyGallery({
  photos,
  floorplans,
  label,
}: {
  photos: PropertyImage[];
  floorplans: PropertyImage[];
  /** e.g. "Homehayes House, Oakdene Close, Pinner" */
  label: string;
}) {
  const slides = useMemo<Slide[]>(
    () => [...photos.map((p) => ({ ...p, kind: "photo" as const })), ...floorplans.map((f) => ({ ...f, kind: "floorplan" as const }))],
    [photos, floorplans],
  );
  const reduceMotion = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [stripIndex, setStripIndex] = useState(0);
  const count = photos.length;

  const open = useCallback((i: number) => {
    setDirection(0);
    setIndex(i);
    document.documentElement.style.overflow = "hidden";
    dialog.current?.showModal();
  }, []);

  const go = useCallback(
    (delta: number) => {
      setDirection(delta);
      setIndex((i) => (i + delta + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    const onOpen = (event: Event) => open((event as CustomEvent<{ index: number }>).detail.index);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [open]);

  // Warm up the neighbouring images so stepping through feels instant.
  useEffect(() => {
    if (!dialog.current?.open) return;
    for (const delta of [1, -1]) {
      const s = slides[(index + delta + slides.length) % slides.length];
      const img = new window.Image();
      img.src = mediaLoader({ src: s.src, width: 1600 });
    }
  }, [index, slides]);

  // Keep the active thumbnail in view.
  useEffect(() => {
    dialog.current?.querySelector(`[data-thumb="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [index]);

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  };

  const slide = slides[index];

  return (
    <>
      <div className="relative">
        <div
          ref={strip}
          onScroll={(e) => {
            const el = e.currentTarget;
            setStripIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
          }}
          className="no-scrollbar -mx-[clamp(1.25rem,4.5vw,5rem)] flex snap-x snap-mandatory overflow-x-auto md:mx-0 md:grid md:h-[clamp(26rem,64vh,42rem)] md:grid-cols-4 md:grid-rows-2 md:gap-2 md:overflow-visible"
        >
          {photos.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => open(i)}
              aria-label={`Open photo ${i + 1} of ${count} in full screen`}
              className={cn(
                "group/tile relative aspect-[4/3] w-full flex-none snap-center overflow-hidden bg-sand md:aspect-auto md:w-auto md:rounded-[2px]",
                tileClass(i, count),
              )}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={tileSizes(i, count)}
                // The first photo is the page's largest element: fetch it first, at high priority.
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                placeholder={photo.blurDataURL as `data:image/${string}`}
                className="animate-settle object-cover transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover/tile:scale-[1.035]"
                style={{ animationDelay: `${Math.min(i, 4) * 0.08}s` }}
              />
              <span aria-hidden="true" className="absolute inset-0 bg-plum-950/0 transition-colors duration-500 group-hover/tile:bg-plum-950/10" />
            </button>
          ))}
        </div>

        <div className="pointer-events-none absolute right-3 bottom-3 flex gap-2 md:right-4 md:bottom-4">
          <span className="tabular rounded-full bg-black/55 px-3 py-1.5 text-[0.75rem] font-medium text-white backdrop-blur-sm md:hidden">
            {Math.min(stripIndex + 1, count)} / {count}
          </span>
          {floorplans.length > 0 ? (
            <button
              type="button"
              onClick={() => open(count)}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[0.6875rem] font-semibold tracking-[0.14em] text-ink uppercase shadow-sm transition-colors hover:bg-white"
            >
              <LayoutPanelTop aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
              Floorplan
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => open(0)}
            className="pointer-events-auto hidden items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[0.6875rem] font-semibold tracking-[0.14em] text-ink uppercase shadow-sm transition-colors hover:bg-white md:inline-flex"
          >
            <Images aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
            All {count} photos
          </button>
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-label={`Photos of ${label}`}
        onKeyDown={onKeyDown}
        onClose={() => {
          document.documentElement.style.overflow = "";
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-[#0d0109]/[0.97] open:flex"
      >
        <div className="flex h-full w-full flex-col">
          <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
            <p className="text-[0.8125rem] tracking-[0.08em] text-white/75" aria-live="polite">
              {slide.kind === "floorplan" ? (
                <span className="eyebrow mr-3 text-white">Floorplan</span>
              ) : (
                <span className="tabular">
                  Photo {index + 1} of {count}
                </span>
              )}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => dialog.current?.close()}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 transition-colors hover:border-white hover:bg-white/10"
            >
              <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
              <span className="sr-only">Close</span>
            </button>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={index}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                drag={slides.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60 || info.velocity.x < -500) go(1);
                  else if (info.offset.x > 60 || info.velocity.x > 500) go(-1);
                }}
                className="absolute inset-0 flex touch-pan-y items-center justify-center px-2 sm:px-20"
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  width={slide.width}
                  height={slide.height}
                  sizes="100vw"
                  draggable={false}
                  placeholder={slide.blurDataURL as `data:image/${string}`}
                  className={cn("h-auto w-auto select-none object-contain", slide.kind === "floorplan" && "rounded-[2px] bg-white p-3")}
                  style={{ maxWidth: `min(100%, ${slide.width}px)`, maxHeight: `min(100%, ${slide.height}px)` }}
                />
              </motion.div>
            </AnimatePresence>

            {slides.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute top-1/2 left-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 backdrop-blur-sm transition-colors hover:border-white sm:inline-flex"
                >
                  <ChevronLeft aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
                  <span className="sr-only">Previous image</span>
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute top-1/2 right-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 backdrop-blur-sm transition-colors hover:border-white sm:inline-flex"
                >
                  <ChevronRight aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
                  <span className="sr-only">Next image</span>
                </button>
              </>
            ) : null}
          </div>

          {slides.length > 1 ? (
            <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-4 py-3 sm:justify-center sm:px-6 sm:py-4">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  data-thumb={i}
                  onClick={() => {
                    setDirection(i > index ? 1 : -1);
                    setIndex(i);
                  }}
                  aria-label={s.kind === "floorplan" ? "Show floorplan" : `Show photo ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  className={cn(
                    "relative h-14 w-20 flex-none overflow-hidden rounded-[2px] transition-opacity sm:h-16 sm:w-24",
                    i === index ? "opacity-100 ring-2 ring-white" : "opacity-45 hover:opacity-80",
                    s.kind === "floorplan" && "bg-white",
                  )}
                >
                  <Image src={s.src} alt="" fill sizes="96px" className={s.kind === "floorplan" ? "object-contain p-1" : "object-cover"} />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
