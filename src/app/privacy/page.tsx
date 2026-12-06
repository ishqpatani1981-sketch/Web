import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import type { LegalBlock } from "@/components/legal/legal-document";
import privacy from "@/content/legal/privacy-policy.json";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy notice",
  description:
    "How Major Estates Harrow Ltd handles your personal data, your rights, and who to contact about data protection.",
  path: "/privacy",
});

/**
 * The agent's privacy notice as published on majorestate.com. Before launch the
 * agent should review it: its list of data processors (web hosting, website
 * management) describes the old website, not this one. See docs/CONTENT.md.
 */
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy notice"
      label="Privacy notice"
      path="/privacy"
      intro="How we handle your personal data, the lawful bases we rely on, and your rights under data protection law."
      blocks={privacy.blocks as LegalBlock[]}
    />
  );
}
