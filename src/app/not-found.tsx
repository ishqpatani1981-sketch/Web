import type { Metadata } from "next";
import { RiseText } from "@/components/motion/rise-text";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { contact } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section aria-labelledby="page-title" className="container-page flex min-h-[80svh] flex-col justify-center pt-[calc(var(--header-h)+3rem)] pb-24">
      <p className="eyebrow animate-fade-up text-plum-600">Error 404</p>
      <RiseText as="h1" id="page-title" text="We can’t find *that page*" className="text-display-xl mt-5 max-w-[14ch]" />
      <p className="mt-8 max-w-lg animate-fade-up text-[1.0625rem] leading-relaxed text-ink-soft" style={{ animationDelay: "0.45s" }}>
        The link may be out of date, or the page may have moved. Try one of these instead, or call us on{" "}
        <a href={contact.phoneHref} className="font-semibold whitespace-nowrap text-plum-700 hover:text-plum-900">
          {contact.phone}
        </a>
        .
      </p>
      <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-x-8 gap-y-5" style={{ animationDelay: "0.6s" }}>
        <ButtonLink href="/properties">Search properties</ButtonLink>
        <TextLink href="/">Home page</TextLink>
        <TextLink href="/contact">Contact us</TextLink>
      </div>
    </section>
  );
}
