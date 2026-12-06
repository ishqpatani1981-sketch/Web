import { cn } from "@/lib/cn";
import { statusBadge, statusTone } from "@/lib/format";
import type { Property } from "@/types/property";

/** Shown for anything other than a plain "For Sale" / "To Let", e.g. "Reduced", "Under Offer", "Sold". */
export function StatusBadge({
  property,
  className,
  always = false,
}: {
  property: Pick<Property, "status" | "statusLabel">;
  className?: string;
  always?: boolean;
}) {
  const plain = /^(for sale|to let)$/i.test(property.statusLabel);
  if (plain && !always) return null;
  const tone = statusTone(property.status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.625rem] font-semibold tracking-[0.16em] uppercase",
        tone === "available" && "bg-white text-plum-800 shadow-sm",
        tone === "pending" && "bg-plum-700 text-white",
        tone === "closed" && "bg-ink text-white",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", tone === "available" ? "bg-plum-500" : tone === "pending" ? "bg-plum-200" : "bg-white/60")}
      />
      {statusBadge(property)}
    </span>
  );
}
