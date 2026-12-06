import Image from 'next/image';
import { Reveal, ScrollZoom } from '@/components/motion/Motion';

type Img = { url: string; alt: string; width?: number; height?: number };

const ratio = (img: Img) => (img.width && img.height ? img.width / img.height : 1);
const unoptimised = (url: string) => !url.startsWith('/') && !url.includes('.supabase.co/');

/**
 * Editorial section below the purchase area: the product's widest photograph shown large and
 * uncropped (framed at its own aspect ratio), then any remaining photographs as a two-up
 * gallery. Only appears for products with more than one photograph.
 */
export function ProductStory({ name, description, images }: { name: string; description: string | null; images: Img[] }) {
  const rest = images.slice(1);
  if (!rest.length) return null;
  const hero = rest.reduce((a, b) => (ratio(b) > ratio(a) ? b : a));
  const details = rest.filter((i) => i !== hero);
  const lead = description?.split(/\n\s*\n/)[0];

  return (
    <section className="mx-auto mt-28 max-w-7xl px-5 sm:px-8" aria-labelledby="story-heading" data-testid="product-story">
      <Reveal>
        <figure className="relative">
          <div
            className="relative w-full overflow-hidden rounded-[32px] bg-graphite ring-1 ring-white/[0.07]"
            style={{ aspectRatio: hero.width && hero.height ? `${hero.width} / ${hero.height}` : '16 / 9' }}
          >
            <ScrollZoom from={1.08} to={1} className="absolute inset-0">
              <Image src={hero.url} alt={hero.alt || name} fill sizes="(min-width:1280px) 1216px, 100vw" quality={90} className="object-cover" unoptimized={unoptimised(hero.url)} />
            </ScrollZoom>
            <div className="pointer-events-none absolute inset-0 rounded-[32px] ring-1 ring-inset ring-white/[0.06]" />
          </div>
          <figcaption className="glass glass-edge relative z-[1] mx-auto mt-4 w-full max-w-2xl rounded-[28px] px-6 py-7 text-center sm:-mt-16 sm:w-[calc(100%-1.5rem)] sm:px-10 sm:py-9">
            <p className="text-[10.5px] uppercase tracking-[0.3em] text-champagne/90">In detail</p>
            <h2 id="story-heading" className="mt-3 font-serif text-[clamp(1.6rem,3vw,2.4rem)] italic leading-tight text-paper">
              {name}
            </h2>
            {lead && <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-silver/85">{lead}</p>}
          </figcaption>
        </figure>
      </Reveal>

      {details.length > 0 && (
        <ul className="mt-16 grid gap-5 sm:grid-cols-2" aria-label={`More photographs of ${name}`}>
          {details.map((img, i) => (
            <Reveal as="li" key={img.url} delay={i * 0.08}>
              <div className="relative overflow-hidden rounded-[28px] bg-graphite ring-1 ring-white/[0.07]" style={{ aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : '1 / 1' }}>
                <Image src={img.url} alt={img.alt || name} fill sizes="(min-width:640px) 50vw, 100vw" quality={90} className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] hover:scale-[1.03]" unoptimized={unoptimised(img.url)} />
              </div>
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  );
}
