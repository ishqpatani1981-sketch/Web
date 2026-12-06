import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * Words rise from behind a mask, one after another, using a CSS animation.
 *
 * For headings at the top of a page: the animation starts with the first paint
 * rather than after hydration, so it never delays the page appearing. Wrap a
 * phrase in asterisks to set it in italic, e.g. "Homes *to rent*".
 * Reduced-motion users get the text straight away (see globals.css).
 */
export function RiseText({
  text,
  as: Tag = "span",
  id,
  className,
  delay = 0.1,
  stagger = 0.07,
}: {
  text: string;
  as?: "span" | "h1" | "h2" | "p";
  id?: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const plain = text.replace(/\*/g, "");
  const words = text
    .split("*")
    .flatMap((segment, s) => segment.split(" ").filter(Boolean).map((word) => ({ word, italic: s % 2 === 1 })));
  const animated = (
    <span aria-hidden="true" className="block">
      {words.map(({ word, italic }, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="-mt-[0.06em] -mb-[0.2em] inline-block overflow-hidden pt-[0.06em] pb-[0.2em] align-bottom">
            <span
              className={cn("inline-block animate-rise", italic && "italic")}
              style={{ animationDelay: `${(delay + i * stagger).toFixed(2)}s` } as CSSProperties}
            >
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );

  // Screen readers get the sentence whole rather than word by word. A heading can carry it as
  // aria-label, so the words exist once in the page (search engines and copy and paste see them
  // once). Other elements may not be named that way, so they keep a visually hidden copy.
  if (Tag === "h1" || Tag === "h2") {
    return (
      <Tag id={id} className={className} aria-label={plain}>
        {animated}
      </Tag>
    );
  }
  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{plain}</span>
      {animated}
    </Tag>
  );
}
