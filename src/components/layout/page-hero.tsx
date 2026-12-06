import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { RiseText } from "@/components/motion/rise-text";
import { ScrollDrift } from "@/components/motion/scroll-drift";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import type { PropertyImage } from "@/types/property";
import { cn } from "@/lib/cn";

const fadeDelay = (s: number) => ({ animationDelay: `${s}s` }) as CSSProperties;

/**
 * Full-bleed photographic opening for the main editorial pages. The site header
 * sits over it in its light-on-dark state (see OVERLAY_ROUTES in site-header.tsx).
 */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  intro,
  image,
  children,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  /** Wrap a phrase in asterisks to set it in italic. */
  title: string;
  intro: ReactNode;
  image: PropertyImage;
  children?: ReactNode;
}) {
  return (
    <section
      aria-labelledby="page-title"
      className="on-dark relative isolate flex min-h-[max(36rem,86svh)] items-end overflow-hidden bg-plum-950 pt-[calc(var(--header-h)+2rem)] text-white"
    >
      <ScrollDrift className="absolute inset-0 -z-10 origin-top">
        <Image
          src={image.src}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          placeholder={image.blurDataURL as `data:image/${string}`}
          className="animate-settle object-cover"
        />
      </ScrollDrift>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(24,2,15,0.55)_0%,rgba(24,2,15,0.25)_35%,rgba(24,2,15,0.85)_100%)]"
      />
      <div className="container-page pb-14 sm:pb-20 lg:pb-24">
        <Breadcrumbs items={crumbs} onDark className="animate-fade-up" />
        <p className="eyebrow mt-10 animate-fade-up text-white/70" style={fadeDelay(0.1)}>
          {eyebrow}
        </p>
        <RiseText as="h1" id="page-title" text={title} className="text-display-xl mt-5 max-w-[15ch]" delay={0.15} />
        <div className="mt-8 max-w-xl animate-fade-up text-[1.0625rem] leading-relaxed text-white/80" style={fadeDelay(0.55)}>
          {intro}
        </div>
        {children ? (
          <div className="mt-10 animate-fade-up" style={fadeDelay(0.7)}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Plain opening for utility pages (contact, fees, legal): breadcrumb, heading, intro. */
export function PageHeader({
  crumbs,
  eyebrow,
  title,
  intro,
  className,
  children,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("container-page pt-[calc(var(--header-h)+2.5rem)] pb-10 sm:pt-[calc(var(--header-h)+3.25rem)] lg:pb-14", className)}>
      <Breadcrumbs items={crumbs} className="animate-fade-up" />
      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow animate-fade-up text-plum-600" style={fadeDelay(0.05)}>
            {eyebrow}
          </p>
          <RiseText as="h1" id="page-title" text={title} className="text-display-lg mt-4 max-w-[18ch]" />
        </div>
        {intro ? (
          <div className="max-w-md animate-fade-up text-[1rem] leading-relaxed text-ink-soft lg:col-span-4 lg:justify-self-end" style={fadeDelay(0.45)}>
            {intro}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}
