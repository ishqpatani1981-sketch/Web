import { splitPriceLabel } from "@/lib/format";
import { cn } from "@/lib/cn";

/** The published price, with its period ("PCM") set small and any qualifier above it. */
export function Price({
  label,
  qualifier,
  className,
  amountClassName,
}: {
  label: string;
  qualifier?: string | null;
  className?: string;
  amountClassName?: string;
}) {
  const { amount, period } = splitPriceLabel(label);
  return (
    <p className={cn("leading-none", className)}>
      {qualifier ? <span className="eyebrow mb-2 block text-plum-600">{qualifier}</span> : null}
      <span className={cn("font-display tabular text-[1.75rem] text-ink", amountClassName)}>{amount}</span>
      {period ? <span className="ml-1.5 text-[0.75rem] font-semibold tracking-[0.12em] text-ink-soft uppercase">{period}</span> : null}
    </p>
  );
}
