import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "light" | "outline" | "outline-light" | "ghost";
type Size = "md" | "lg";

const base =
  "group/button relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full font-sans font-semibold uppercase tracking-[0.14em] transition-[background-color,color,border-color,box-shadow] duration-500 ease-[var(--ease-luxe)] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-plum-700 text-white hover:bg-plum-800 shadow-[0_10px_30px_-12px_rgba(91,9,63,0.55)]",
  light: "bg-white text-plum-800 hover:bg-plum-50",
  outline: "border border-ink/25 text-ink hover:border-plum-700 hover:text-plum-700",
  "outline-light": "border border-white/50 text-white hover:border-white hover:bg-white/10",
  ghost: "text-plum-700 hover:text-plum-900 px-0!",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-6 text-[0.6875rem]",
  lg: "h-14 px-8 text-[0.75rem]",
};

export function buttonClasses({ variant = "primary", size = "md", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

function Arrow({ external }: { external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <span aria-hidden="true" className="relative -mr-1 inline-flex h-4 w-4 overflow-hidden">
      <Icon className="absolute inset-0 h-4 w-4 transition-transform duration-500 ease-[var(--ease-luxe)] group-hover/button:translate-x-[130%]" strokeWidth={1.75} />
      <Icon className="absolute inset-0 h-4 w-4 -translate-x-[130%] transition-transform duration-500 ease-[var(--ease-luxe)] group-hover/button:translate-x-0" strokeWidth={1.75} />
    </span>
  );
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  arrow?: boolean;
  children: ReactNode;
};

export function ButtonLink({ variant, size, className, arrow = true, children, ...props }: ButtonLinkProps) {
  return (
    <Link {...props} className={buttonClasses({ variant, size, className })}>
      <span>{children}</span>
      {arrow ? <Arrow /> : null}
    </Link>
  );
}

/** For tel:, mailto: and off-site links, which do not go through the router. */
export function ButtonAnchor({
  variant,
  size,
  className,
  arrow = true,
  children,
  ...props
}: ComponentProps<"a"> & { variant?: Variant; size?: Size; arrow?: boolean }) {
  const external = typeof props.href === "string" && /^https?:/.test(props.href);
  return (
    <a {...props} className={buttonClasses({ variant, size, className })}>
      <span>{children}</span>
      {arrow ? <Arrow external={external} /> : null}
    </a>
  );
}

export function Button({
  variant,
  size,
  className,
  arrow = false,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; arrow?: boolean }) {
  return (
    <button type="button" {...props} className={buttonClasses({ variant, size, className })}>
      <span className="inline-flex items-center gap-2">{children}</span>
      {arrow ? <Arrow /> : null}
    </button>
  );
}

/** Underlined text link with a small arrow, for secondary actions. */
export function TextLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn(
        "group/link inline-flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-plum-700 hover:text-plum-900",
        className,
      )}
    >
      <span className="link-underline pb-1">{children}</span>
      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-luxe)] group-hover/link:translate-x-1" strokeWidth={1.75} />
    </Link>
  );
}
