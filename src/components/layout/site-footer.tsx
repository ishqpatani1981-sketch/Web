import Link from "next/link";
import { listingsImportedAt } from "@/data/properties";
import { addressLines, company, contact, documents, memberships, site, socials } from "@/lib/site";

const columns: Array<{ heading: string; links: Array<{ label: string; href: string }> }> = [
  {
    heading: "Properties",
    links: [
      { label: "For sale", href: "/properties?type=sale" },
      { label: "To rent", href: "/properties?type=rent" },
      { label: "Available now", href: "/properties?status=available" },
      { label: "Book a valuation", href: "/valuation" },
    ],
  },
  {
    heading: "Services",
    links: [
      { label: "Selling", href: "/services#selling" },
      { label: "Buying", href: "/services#buying" },
      { label: "Lettings", href: "/services#lettings" },
      { label: "Property management", href: "/services#property-management" },
      { label: "Mortgages", href: "/services#mortgages" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Fees & documents", href: "/fees" },
      { label: "Privacy notice", href: "/privacy" },
      { label: "Terms of use", href: "/terms" },
      { label: "Image credits", href: "/credits" },
    ],
  },
];

const updated = new Date(listingsImportedAt).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/London",
});

export function SiteFooter() {
  return (
    <footer data-site-footer="" className="on-dark relative overflow-hidden bg-plum-950 text-white/70">
      <div className="container-page grid gap-14 pt-20 pb-14 lg:grid-cols-12 lg:gap-10 lg:pt-28">
        <div className="lg:col-span-4">
          {/* The supplied logo artwork (white oval), as a vector trace. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/major-badge.svg" alt="Major Estates" width={2063} height={617} className="h-auto w-44" />
          <p className="mt-8 max-w-sm text-[0.9375rem] leading-relaxed">
            Independent estate and letting agents on Wealdstone High Street, Harrow. Sales, lettings, property
            management, free valuations and independent mortgage advice.
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem]">
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline pb-0.5 text-white/80 hover:text-white">
                  {s.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-5">
          {columns.map((col) => (
            <div key={col.heading}>
              <h2 className="eyebrow mb-5 text-white/45">{col.heading}</h2>
              <ul className="space-y-3 text-[0.9375rem]">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-underline pb-0.5 text-white/80 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="lg:col-span-3">
          <h2 className="eyebrow mb-5 text-white/45">Visit or call</h2>
          <address className="text-[0.9375rem] leading-relaxed not-italic">
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <p className="mt-5">
            <a href={contact.phoneHref} className="font-display tabular text-2xl text-white hover:text-plum-200">
              {contact.phone}
            </a>
          </p>
          <ul className="mt-4 space-y-1.5 text-[0.875rem]">
            {[contact.emails.sales, contact.emails.lettings, contact.emails.mortgages].map((email) => (
              <li key={email}>
                <a href={`mailto:${email}`} className="link-underline pb-0.5 text-white/80 hover:text-white">
                  {email}
                </a>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-1 text-[0.875rem]">
            {contact.hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-4 border-b border-white/10 pb-1.5">
                <dt>{h.days}</dt>
                <dd className="tabular text-white/85">{h.opens ? `${h.opens} – ${h.closes}` : "Closed"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="container-page border-t border-white/10 py-8">
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[0.75rem] tracking-[0.08em] text-white/55 uppercase">
          <li className="text-white/40">Members of</li>
          {memberships.map((m) => (
            <li key={m.short}>
              <a
                href={m.url}
                {...(m.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="transition-colors hover:text-white"
                title={m.name}
              >
                {m.name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="container-page space-y-3 border-t border-white/10 py-8 text-[0.75rem] leading-relaxed text-white/45">
        <p>
          {company.agency.name} trading as {company.agency.tradingAs}. Company registration no. {company.agency.number}.{" "}
          {company.financial.name}. Company registration no. {company.financial.number}.
        </p>
        <p>
          {company.financial.name} is authorised and regulated by the Financial Conduct Authority, registration number{" "}
          {company.financial.fcaNumber}. Your home may be repossessed if you do not keep up repayments on your mortgage.
        </p>
        <p>
          Client Money Protection scheme reference {company.cmpSchemeRef} (
          <a href={documents.cmpCertificate} className="underline decoration-white/30 underline-offset-2 hover:text-white">
            certificate
          </a>
          ). Property listings last updated {updated}.
        </p>
        <p className="text-white/35">
          © {new Date(listingsImportedAt).getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
