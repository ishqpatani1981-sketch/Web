"use client";

import { Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { contact } from "@/lib/site";

/**
 * Call / enquire bar fixed to the bottom of the screen on phones. It steps out of the
 * way while the enquiry form or the footer is on screen.
 */
export function MobileEnquiryBar({ label, targetId }: { label: string; targetId: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const targets = [document.getElementById(targetId), document.querySelector("[data-site-footer]")].filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );
    if (targets.length === 0) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setHidden(visible.size > 0);
    });
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [targetId]);

  return (
    <div
      className={cn(
        "print-hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/92 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-transform duration-500 ease-[var(--ease-luxe)] lg:hidden",
        hidden ? "translate-y-full" : "translate-y-0",
      )}
      inert={hidden}
    >
      <div className="mx-auto flex max-w-xl gap-3">
        <a
          href={contact.phoneHref}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line-strong text-[0.75rem] font-semibold tracking-[0.12em] text-ink uppercase"
        >
          <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          Call
        </a>
        <a
          href={`#${targetId}`}
          className="inline-flex h-12 flex-[1.6] items-center justify-center rounded-full bg-plum-700 text-[0.75rem] font-semibold tracking-[0.12em] text-white uppercase"
        >
          {label}
        </a>
      </div>
    </div>
  );
}
