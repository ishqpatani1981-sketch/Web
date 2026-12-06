import Link from "next/link";
import { cn } from "@/lib/cn";

export interface Crumb {
  label: string;
  /** Omit for the current page. */
  href?: string;
}

/** Visible breadcrumb trail. Pair with breadcrumbJsonLd() for search engines. */
export function Breadcrumbs({ items, className, onDark = false }: { items: Crumb[]; className?: string; onDark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] tracking-[0.08em]", onDark ? "text-white/60" : "text-ink-faint")}>
        {items.map((item, i) => (
          <li key={item.label} className="inline-flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link href={item.href} className={cn("link-underline pb-0.5", onDark ? "hover:text-white" : "hover:text-ink")}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={onDark ? "text-white/85" : "text-ink-soft"}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
