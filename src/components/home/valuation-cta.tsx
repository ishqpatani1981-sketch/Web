import Image from "next/image";
import { Parallax } from "@/components/motion/parallax";
import { MaskedText } from "@/components/motion/reveal";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import { stockImage } from "@/data/stock";
import { contact } from "@/lib/site";

/** Closing call to action with a slow parallax photograph behind it. */
export function ValuationCta() {
  const image = stockImage("modern-home-evening");
  return (
    <section aria-labelledby="valuation-cta-heading" className="on-dark relative isolate overflow-hidden bg-plum-950 text-white">
      <Parallax className="absolute inset-0 -z-10" distance={14}>
        <Image src={image.src} alt="" fill sizes="100vw" className="object-cover" placeholder={image.blurDataURL as `data:image/${string}`} />
      </Parallax>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(24,2,15,0.88)_0%,rgba(24,2,15,0.6)_45%,rgba(24,2,15,0.15)_100%)]" />
      <div className="container-page py-32 sm:py-40 lg:py-52">
        <p className="eyebrow text-white/70">Free, no obligation valuation</p>
        <MaskedText as="h2" id="valuation-cta-heading" text="How much is your property worth?" className="text-display-xl mt-5 max-w-[14ch]" />
        <p className="mt-8 max-w-lg text-[1.0625rem] leading-relaxed text-white/80">
          Thinking of selling or letting, or just curious to know how much your home is worth? We’ll arrange a free, no
          obligation valuation at a time and date to suit you.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/valuation" variant="light" size="lg">
            Book a valuation
          </ButtonLink>
          <ButtonAnchor href={contact.phoneHref} variant="outline-light" size="lg" arrow={false}>
            Call {contact.phone}
          </ButtonAnchor>
        </div>
      </div>
    </section>
  );
}
