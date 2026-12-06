import { PageHeader } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { LegalContents, LegalDocument, type LegalBlock } from "./legal-document";

export function LegalPage({
  title,
  label,
  path,
  intro,
  blocks,
}: {
  title: string;
  /** Breadcrumb label. */
  label: string;
  path: string;
  intro: string;
  blocks: LegalBlock[];
}) {
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", href: "/" }, { label }]} eyebrow="Legal" title={title} intro={<p>{intro}</p>} />
      <div className="container-page grid gap-12 border-t border-line pt-14 pb-24 sm:pb-32 lg:grid-cols-12 lg:gap-10">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <LegalContents blocks={blocks} />
          </div>
        </aside>
        <div className="lg:col-span-8 lg:col-start-5">
          <LegalDocument blocks={blocks} />
        </div>
      </div>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: label, path },
        ])}
      />
    </>
  );
}
