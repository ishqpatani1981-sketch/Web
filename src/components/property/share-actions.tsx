"use client";

import { Check, Link2, Mail, MessageCircle, Printer, Share2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

const itemClass =
  "inline-flex items-center gap-2 rounded-full border border-line-strong px-3.5 py-2 text-[0.75rem] font-medium text-ink-soft transition-colors hover:border-plum-600 hover:text-plum-700";

/** Share (native share sheet where available, otherwise copy link), WhatsApp, email and print. */
export function ShareActions({ title, url, className }: { title: string; url: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const data = { title, text: title, url };
    if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(data))) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if ((error as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  const text = `${title} ${url}`;
  return (
    <div className={cn("print-hidden", className)}>
      <ul className="flex flex-wrap gap-2">
        <li>
          <button type="button" onClick={share} className={itemClass}>
            {copied ? <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} /> : <Share2 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />}
            {copied ? "Link copied" : "Share"}
          </button>
        </li>
        <li>
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={itemClass}>
            <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`} className={itemClass}>
            <Mail aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            Email
          </a>
        </li>
        <li>
          <button type="button" onClick={() => window.print()} className={itemClass}>
            <Printer aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            Print brochure
          </button>
        </li>
      </ul>
      <p className="sr-only" aria-live="polite">
        {copied ? "Link copied to the clipboard" : ""}
      </p>
      <noscript>
        <p className="mt-2 inline-flex items-center gap-1.5 text-[0.75rem] text-ink-faint">
          <Link2 aria-hidden="true" className="h-3 w-3" /> {url}
        </p>
      </noscript>
    </div>
  );
}
