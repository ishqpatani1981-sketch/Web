'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { PenArt } from './PenArt';
import { cn } from '@/lib/utils';

type Img = { url: string; alt: string; width?: number; height?: number };

const unoptimised = (url: string) => !url.startsWith('/') && !url.includes('.supabase.co/');
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Photograph frame: the whole photo is always shown (object-contain, never cropped or
 * stretched), sitting on a soft, blurred enlargement of itself so any spare space reads as
 * part of the same lit scene rather than as empty bars.
 */
const ratioOf = (img?: Img) => (img?.width && img?.height ? img.width / img.height : null);

function PhotoFrame({ img, alt, priority, sizes, frameRatio }: { img: Img; alt: string; priority?: boolean; sizes: string; frameRatio: number }) {
  const r = ratioOf(img);
  // When the photo's shape differs from the frame, feather its edges into the backdrop.
  const mismatch = !r || Math.abs(r - frameRatio) / frameRatio > 0.03;
  const feather = r && r > frameRatio ? 'linear-gradient(to bottom, transparent, #000 7%, #000 93%, transparent)' : 'linear-gradient(to right, transparent, #000 7%, #000 93%, transparent)';
  return (
    <>
      {mismatch && (
        <>
          <Image src={img.url} alt="" aria-hidden="true" fill sizes="64px" quality={75} className="scale-125 object-cover opacity-60 blur-2xl" unoptimized={unoptimised(img.url)} />
          <div className="absolute inset-0 bg-[radial-gradient(75%_65%_at_50%_45%,rgba(5,5,6,0.15),rgba(5,5,6,0.7))]" />
        </>
      )}
      <Image
        src={img.url}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        quality={90}
        className="object-contain"
        style={mismatch ? { maskImage: feather, WebkitMaskImage: feather } : undefined}
        unoptimized={unoptimised(img.url)}
      />
    </>
  );
}

export function ProductGallery({ images, name, colour, penType }: { images: Img[]; name: string; colour: string | null; penType: string | null }) {
  const placeholderViews = [-38, -64, -12];
  const slides = images.length ? images.map((img) => ({ kind: 'image' as const, img })) : placeholderViews.map((angle) => ({ kind: 'art' as const, angle }));
  const count = slides.length;
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const current = slides[index];
  // The stage takes the shape of the lead photograph (within portrait 4:5 … landscape 5:4).
  const leadRatio = ratioOf(images[0]);
  const frameRatio = leadRatio ? Math.min(1.25, Math.max(0.8, leadRatio)) : null;

  const go = useCallback((to: number, dir?: number) => {
    setState(([i]) => {
      const next = ((to % count) + count) % count;
      return [next, dir ?? (next > i ? 1 : -1)];
    });
    setZoom(null);
  }, [count]);
  const step = useCallback((dir: number) => setState(([i]) => [((i + dir) % count + count) % count, dir]), [count]);

  // Native <dialog> gives focus trapping, Escape-to-close and a top layer for free.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (lightbox && !d.open) d.showModal();
    if (!lightbox && d.open) d.close();
  }, [lightbox]);

  const onKey = (e: React.KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };
  const swipeHandlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: React.PointerEvent) => {
      const s = swipe.current;
      swipe.current = null;
      if (!s || count < 2) return;
      const dx = e.clientX - s.x;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.3) step(dx < 0 ? 1 : -1);
    },
  };

  const slideVariants = {
    enter: (dir: number) => ({ opacity: 0, x: dir * 28, scale: 1.02 }),
    centre: { opacity: 1, x: 0, scale: 1 },
    exit: (dir: number) => ({ opacity: 0, x: dir * -28 }),
  };

  return (
    <div className="lg:sticky lg:top-28">
      <div
        className={cn('group/gallery relative touch-pan-y overflow-hidden rounded-[32px] bg-gradient-to-b from-graphite to-ink ring-1 ring-white/[0.07]', !frameRatio && 'aspect-square sm:aspect-[4/5]')}
        style={frameRatio ? { aspectRatio: String(frameRatio) } : undefined}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          // No zoom while over the controls, so the arrows act on a steady image.
          if ((e.target as HTMLElement).closest('button')) return setZoom(null);
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onPointerLeave={() => setZoom(null)}
        onKeyDown={onKey}
        {...swipeHandlers}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${name} — product images`}
        data-cursor-label={zoom ? undefined : 'Zoom'}
        data-testid="product-gallery"
      >
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(60%_50%_at_50%_40%,rgba(255,255,255,0.06),transparent_70%)]" />
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={index}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="centre"
            exit="exit"
            className="absolute inset-0"
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
          >
            <div
              className="absolute inset-0 transition-transform duration-300 ease-out"
              style={zoom ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            >
              {current.kind === 'image' ? (
                <PhotoFrame img={current.img} alt={current.img.alt || name} priority={index === 0} sizes="(min-width:1024px) 55vw, 100vw" frameRatio={frameRatio ?? 0.8} />
              ) : (
                <PenArt colour={colour} name={name} penType={penType} angle={current.angle} className="h-full w-full" title={`${name} — placeholder illustration, view ${index + 1}`} />
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {!images.length && (
          <span className="absolute bottom-4 left-1/2 z-[2] -translate-x-1/2 rounded-full bg-black/45 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-silver/70 backdrop-blur">
            Placeholder illustration — product photography to follow
          </span>
        )}

        {count > 1 && (
          <>
            <div className="pointer-events-none absolute inset-x-4 top-1/2 z-[2] flex -translate-y-1/2 justify-between">
              {[-1, 1].map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => step(dir)}
                  aria-label={dir < 0 ? 'Previous image' : 'Next image'}
                  className="glass pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full text-paper opacity-100 transition-all duration-500 hover:scale-105 sm:opacity-0 sm:group-hover/gallery:opacity-100 sm:focus-visible:opacity-100"
                >
                  {dir < 0 ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
              ))}
            </div>
            <p className="glass absolute bottom-4 left-4 z-[2] rounded-full px-3 py-1.5 text-[10.5px] tabular-nums tracking-[0.2em] text-silver" aria-live="polite">
              {pad(index + 1)} <span className="text-titanium">/ {pad(count)}</span>
            </p>
          </>
        )}
        {images.length > 0 && (
          <button
            type="button"
            onClick={() => setLightbox(true)}
            aria-label="View full screen"
            className="glass absolute bottom-4 right-4 z-[2] flex h-10 w-10 items-center justify-center rounded-full text-paper transition-transform hover:scale-105"
            data-testid="gallery-expand"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {count > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1" aria-label="Choose an image">
          {slides.map((s, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === index}
              aria-label={`Show image ${i + 1}`}
              onClick={() => go(i)}
              className={cn(
                'relative aspect-square w-[4.5rem] shrink-0 overflow-hidden rounded-2xl bg-graphite ring-1 transition-all duration-500 sm:w-20',
                i === index ? 'ring-champagne/70' : 'opacity-55 ring-white/10 hover:opacity-100',
              )}
            >
              {s.kind === 'image' ? (
                <Image src={s.img.url} alt="" fill sizes="80px" className="object-cover" unoptimized={unoptimised(s.img.url)} />
              ) : (
                <PenArt colour={colour} name={name} penType={penType} angle={s.angle} stage={false} className="h-full w-full" title="" />
              )}
            </button>
          ))}
        </div>
      )}

      {images.length > 0 && (
        <dialog
          ref={dialogRef}
          onClose={() => setLightbox(false)}
          onKeyDown={onKey}
          onClick={(e) => e.target === e.currentTarget && setLightbox(false)}
          aria-label={`${name} — full-screen photographs`}
          className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-paper backdrop:bg-ink/95 backdrop:backdrop-blur-xl"
          data-lenis-prevent
        >
          {lightbox && current.kind === 'image' && (
            <div className="relative flex h-full w-full flex-col" {...swipeHandlers}>
              <div className="flex items-center justify-between px-5 py-4 sm:px-8">
                <p className="text-[11px] uppercase tracking-[0.22em] text-silver">
                  {name} <span className="ml-3 tabular-nums text-titanium">{pad(index + 1)} / {pad(count)}</span>
                </p>
                <button type="button" onClick={() => setLightbox(false)} aria-label="Close full-screen view" className="glass flex h-11 w-11 items-center justify-center rounded-full" autoFocus>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && setLightbox(false)}>
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                  <motion.div key={index} custom={direction} variants={slideVariants} initial="enter" animate="centre" exit="exit" transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-4 sm:inset-x-20 sm:inset-y-2">
                    <Image src={current.img.url} alt={current.img.alt || name} fill sizes="100vw" quality={90} className="object-contain" unoptimized={unoptimised(current.img.url)} />
                  </motion.div>
                </AnimatePresence>
                {count > 1 &&
                  [-1, 1].map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => step(dir)}
                      aria-label={dir < 0 ? 'Previous image' : 'Next image'}
                      className={cn('glass absolute top-1/2 z-[2] hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full sm:flex', dir < 0 ? 'left-5' : 'right-5')}
                    >
                      {dir < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                    </button>
                  ))}
              </div>
              {count > 1 && (
                <div className="flex justify-center gap-2 py-5">
                  {slides.map((_, i) => (
                    <button key={i} type="button" onClick={() => go(i)} aria-label={`Show image ${i + 1}`} aria-pressed={i === index} className="p-2">
                      <span className={cn('block h-1 rounded-full transition-all duration-500', i === index ? 'w-8 bg-champagne' : 'w-3 bg-white/25')} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </dialog>
      )}
    </div>
  );
}
