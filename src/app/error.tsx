"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { contact } from "@/lib/site";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section aria-labelledby="error-title" className="container-page flex min-h-[80svh] flex-col justify-center pt-[calc(var(--header-h)+3rem)] pb-24">
      <p className="eyebrow text-plum-600">Something went wrong</p>
      <h1 id="error-title" className="text-display-xl mt-5 max-w-[15ch]">
        Sorry, this page didn’t load
      </h1>
      <p className="mt-8 max-w-lg text-[1.0625rem] leading-relaxed text-ink-soft">
        Please try again. If it keeps happening, call us on{" "}
        <a href={contact.phoneHref} className="font-semibold whitespace-nowrap text-plum-700 hover:text-plum-900">
          {contact.phone}
        </a>{" "}
        and we&rsquo;ll help straight away.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <ButtonLink href="/" variant="outline">
          Home page
        </ButtonLink>
      </div>
    </section>
  );
}
