import { statSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { ArrowUpRight, FileText } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-hero";
import { Stagger } from "@/components/motion/reveal";
import { SectionReveal } from "@/components/motion/section-reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { COMPLAINTS, LANDLORD_FEES } from "@/content/fees";
import { TENANT_FEES } from "@/content/listing-notes";
import { company, contact, documents } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Fees and documents",
  description:
    "Major Estates landlord and tenant fees, Client Money Protection, deposit protection with the Tenancy Deposit Scheme, and our complaints procedure.",
  alternates: { canonical: "/fees" },
  openGraph: { title: "Fees and documents | Major Estates", url: "/fees" },
};

const linkClass = "text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900";

/** "PDF, 182 KB": read from the file itself so it never drifts. */
function pdfLabel(path: string): string {
  try {
    const bytes = statSync(join(process.cwd(), "public", path)).size;
    return `PDF, ${bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`}`;
  } catch {
    return "PDF";
  }
}

const docs = [
  { title: "Tenant fees", text: "Fees applying as per the Tenant Fees Act 2019.", href: documents.tenantFees },
  { title: "Landlord fees", text: "Letting and management fees, and other charges.", href: documents.landlordFees },
  { title: "Client Money Protection certificate", text: `Scheme reference ${company.cmpSchemeRef}.`, href: documents.cmpCertificate },
  { title: "Complaints procedure", text: "How to raise a concern, and what happens next.", href: documents.complaints },
];

const sections = [
  { id: "landlords", label: "Landlord fees" },
  { id: "tenants", label: "Tenant fees" },
  { id: "protection", label: "Protecting your money" },
  { id: "complaints", label: "Complaints" },
  { id: "documents", label: "Documents" },
];

function FeeTable({ caption, rows }: { caption: string; rows: ReadonlyArray<{ name: string; fee: string }> }) {
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Service</th>
          <th scope="col">Fee</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="border-b border-line">
            <th scope="row" className="py-4 pr-6 align-top text-[1rem] font-normal text-ink">
              {r.name}
            </th>
            <td className="py-4 text-right align-top text-[1rem] font-semibold text-ink tabular">{r.fee}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SectionTitle({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="lg:col-span-4">
      <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
        <p className="eyebrow text-plum-600">{eyebrow}</p>
        <h2 id={`${id}-heading`} className="text-display-md mt-4">
          {title}
        </h2>
      </div>
    </div>
  );
}

export default function FeesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Fees & documents" }]}
        eyebrow="Fees & documents"
        title="Clear fees, *protected money*"
        intro={
          <p>
            Our fees for landlords and tenants, with the documents that set out how client money is protected and how we
            handle complaints.
          </p>
        }
      >
        <nav aria-label="On this page" className="mt-12 animate-fade-up" style={{ animationDelay: "0.6s" }}>
          <ul className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-[0.8125rem] text-ink-soft transition-colors hover:border-plum-700 hover:bg-plum-700 hover:text-white"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <section id="landlords" aria-labelledby="landlords-heading" className="scroll-mt-24 border-t border-line py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
          <SectionTitle id="landlords" eyebrow="For landlords" title="Landlord fees" />
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionReveal>
              <p className="text-[1.0625rem] leading-relaxed text-ink-soft">{LANDLORD_FEES.intro}</p>
              <div className="mt-8 border-t border-line">
                <FeeTable caption="Letting and management fees" rows={LANDLORD_FEES.services} />
              </div>
              <p className="mt-4 text-[0.875rem] leading-relaxed text-ink-faint">{LANDLORD_FEES.vatNote}</p>
              <h3 className="eyebrow mt-12 text-ink-faint">Other fees</h3>
              <div className="mt-3 border-t border-line">
                <FeeTable caption="Other landlord fees" rows={LANDLORD_FEES.other} />
              </div>
              <p className="mt-6 text-[0.875rem] leading-relaxed text-ink-faint">Please note: {LANDLORD_FEES.note}</p>
              <p className="mt-8">
                <a href={documents.landlordFees} className={`text-[0.9375rem] font-semibold ${linkClass}`}>
                  Landlord fees ({pdfLabel(documents.landlordFees)})
                </a>
              </p>
            </SectionReveal>
          </div>
        </div>
      </section>

      <section id="tenants" aria-labelledby="tenants-heading" className="scroll-mt-24 border-t border-line bg-sand/50 py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
          <SectionTitle id="tenants" eyebrow="For tenants" title="Tenant fees" />
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionReveal>
              <h3 className="text-[1.125rem] font-semibold text-ink">{TENANT_FEES.heading}</h3>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-soft">{TENANT_FEES.intro}</p>
              <ol className="mt-8 border-t border-line">
                {TENANT_FEES.items.map((item, i) => (
                  <li key={item} className="grid grid-cols-[2.5rem_1fr] gap-2 border-b border-line py-4 text-[1rem] leading-relaxed text-ink">
                    <span aria-hidden="true" className="tabular font-display text-[1.125rem] text-plum-600">
                      {i + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-8">
                <a href={documents.tenantFees} className={`text-[0.9375rem] font-semibold ${linkClass}`}>
                  Tenant fees ({pdfLabel(documents.tenantFees)})
                </a>
              </p>
            </SectionReveal>
          </div>
        </div>
      </section>

      <section id="protection" aria-labelledby="protection-heading" className="scroll-mt-24 border-t border-line py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
          <SectionTitle id="protection" eyebrow="Peace of mind" title="Protecting your money" />
          <div className="lg:col-span-7 lg:col-start-6">
            <Stagger className="grid gap-px overflow-hidden rounded-[2px] border border-line bg-line sm:grid-cols-2" itemClassName="bg-ivory">
              <div className="flex h-full flex-col p-8">
                <h3 className="text-[1.0625rem] font-semibold text-ink">Client Money Protection</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                  Client Money Protection reimburses landlords and tenants should an agent misappropriate their rent, deposit or
                  other client funds. Our scheme reference is {company.cmpSchemeRef}.
                </p>
                <a href={documents.cmpCertificate} className={`mt-auto pt-6 text-[0.875rem] font-semibold ${linkClass}`}>
                  View our certificate ({pdfLabel(documents.cmpCertificate)})
                </a>
              </div>
              <div className="flex h-full flex-col p-8">
                <h3 className="text-[1.0625rem] font-semibold text-ink">Deposit protection</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                  We handle and arrange deposit protection with the Government approved Tenancy Deposit Scheme.
                </p>
                <a href="https://www.tenancydepositscheme.com/" target="_blank" rel="noopener noreferrer" className={`mt-auto inline-flex items-center gap-1 pt-6 text-[0.875rem] font-semibold ${linkClass}`}>
                  Tenancy Deposit Scheme
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </Stagger>
          </div>
        </div>
      </section>

      <section id="complaints" aria-labelledby="complaints-heading" className="scroll-mt-24 border-t border-line bg-sand/50 py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
          <SectionTitle id="complaints" eyebrow="When things need sorting out" title="Complaints" />
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionReveal>
              <ol className="space-y-6">
                {COMPLAINTS.steps.map((step, i) => (
                  <li key={step} className="grid grid-cols-[2.5rem_1fr] gap-2 text-[1rem] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="tabular font-display text-[1.25rem] leading-snug text-plum-600">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-[0.9375rem] leading-relaxed text-ink-soft">
                Write to us at 77 High Street, Wealdstone, Harrow, Middlesex HA3 5DQ, call{" "}
                <a href={contact.phoneHref} className={linkClass}>
                  {contact.phone}
                </a>{" "}
                or email{" "}
                <a href={`mailto:${contact.emails.lettings}`} className={linkClass}>
                  {contact.emails.lettings}
                </a>
                .
              </p>

              <div className="mt-10 rounded-[2px] border border-line bg-white p-8">
                <h3 className="eyebrow text-ink-faint">Independent redress scheme</h3>
                <p className="font-display mt-3 text-[1.75rem] leading-tight text-ink">{COMPLAINTS.redress.name}</p>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">{COMPLAINTS.redress.address}</p>
                <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem]">
                  <span className="tabular">{COMPLAINTS.redress.phone}</span>
                  <a href={`mailto:${COMPLAINTS.redress.email}`} className={linkClass}>
                    {COMPLAINTS.redress.email}
                  </a>
                  <a href={COMPLAINTS.redress.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    www.tpos.co.uk<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
                <p className="mt-5 text-[0.875rem] leading-relaxed text-ink-faint">
                  If you are still not satisfied after our final response, you can contact our independent redress scheme.{" "}
                  {COMPLAINTS.redress.deadline}
                </p>
              </div>

              <p className="mt-8 text-[0.875rem] leading-relaxed text-ink-faint">
                Complaints about mortgages or insurance are handled by {company.financial.name}: see the{" "}
                <Link href="/services#mortgages" className={linkClass}>
                  mortgage section
                </Link>{" "}
                of our services page. Full details are in our{" "}
                <a href={documents.complaints} className={linkClass}>
                  complaints procedure ({pdfLabel(documents.complaints)})
                </a>
                .
              </p>
            </SectionReveal>
          </div>
        </div>
      </section>

      <section id="documents" aria-labelledby="documents-heading" className="scroll-mt-24 border-t border-line py-20 sm:py-28">
        <div className="container-page">
          <h2 id="documents-heading" className="text-display-md">
            Documents
          </h2>
          <Stagger as="ul" itemAs="li" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
            {docs.map((d) => (
              <a
                key={d.href}
                href={d.href}
                className="group flex h-full flex-col rounded-[2px] border border-line bg-white p-7 transition-[border-color,box-shadow] duration-500 hover:border-plum-300 hover:shadow-[0_20px_40px_-28px_rgba(91,9,63,0.45)]"
              >
                <FileText aria-hidden="true" className="h-6 w-6 text-plum-600" strokeWidth={1.5} />
                <span className="mt-6 text-[1.0625rem] font-semibold text-ink group-hover:text-plum-800">{d.title}</span>
                <span className="mt-2 text-[0.875rem] leading-relaxed text-ink-soft">{d.text}</span>
                <span className="mt-auto pt-6 text-[0.75rem] font-semibold tracking-[0.14em] text-ink-faint uppercase">
                  {pdfLabel(d.href)}
                </span>
              </a>
            ))}
          </Stagger>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Fees & documents", path: "/fees" },
        ])}
      />
    </>
  );
}
