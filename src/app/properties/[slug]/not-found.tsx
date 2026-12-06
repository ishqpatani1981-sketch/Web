import type { Metadata } from "next";
import { RiseText } from "@/components/motion/rise-text";
import { ButtonLink, TextLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Property not found",
};

/** Shown for listing addresses we don't have, such as an old link to a home that has since come off the market. */
export default function ListingNotFound() {
  return (
    <section aria-labelledby="page-title" className="container-page flex min-h-[80svh] flex-col justify-center pt-[calc(var(--header-h)+3rem)] pb-24">
      <p className="eyebrow animate-fade-up text-plum-600">Listing not found</p>
      <RiseText as="h1" id="page-title" text="This home is no longer *listed here*" className="text-display-xl mt-5 max-w-[15ch]" />
      <p className="mt-8 max-w-lg animate-fade-up text-[1.0625rem] leading-relaxed text-ink-soft" style={{ animationDelay: "0.45s" }}>
        It may have been sold, let or withdrawn, or the link may be wrong. Our current homes are all in the property search.
      </p>
      <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-x-8 gap-y-5" style={{ animationDelay: "0.6s" }}>
        <ButtonLink href="/properties?type=sale">Homes for sale</ButtonLink>
        <ButtonLink href="/properties?type=rent" variant="outline">
          Homes to rent
        </ButtonLink>
        <TextLink href="/contact">Ask the team</TextLink>
      </div>
    </section>
  );
}
