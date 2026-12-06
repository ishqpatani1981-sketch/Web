import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import type { LegalBlock } from "@/components/legal/legal-document";
import terms from "@/content/legal/terms-of-use.json";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use",
  description:
    "The terms that apply to your use of the Major Estates website.",
  path: "/terms",
});

/** The agent's terms of use as published on majorestate.com (see docs/CONTENT.md). */
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      label="Terms of use"
      path="/terms"
      intro="The terms that apply when you use this website."
      blocks={terms.blocks as LegalBlock[]}
    />
  );
}
