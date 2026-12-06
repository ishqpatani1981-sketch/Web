import { Fragment, type ReactNode } from "react";

export type LegalBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "p"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; rows: string[][] };

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Turns email addresses in the copy into mailto links (trailing full stops stay outside the link). */
function linkify(text: string): ReactNode {
  const parts = text.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={`mailto:${part}`}>
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** A legal document stored as blocks (see src/content/legal/*.json). */
export function LegalDocument({ blocks }: { blocks: LegalBlock[] }) {
  return (
    <div className="prose-estate max-w-3xl">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "heading": {
            const Tag = block.level === 2 ? "h2" : "h3";
            return (
              <Tag key={i} id={slugify(block.text)} className="scroll-mt-28">
                {block.text}
              </Tag>
            );
          }
          case "p":
            return <p key={i}>{linkify(block.text)}</p>;
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag key={i}>
                {block.items.map((item, j) => (
                  // Static text that never reorders, so the position is a stable key.
                  <li key={j}>{linkify(item)}</li>
                ))}
              </Tag>
            );
          }
          case "table": {
            const [head, ...rows] = block.rows;
            return (
              <div key={i} className="-mx-1 overflow-x-auto px-1" role="region" aria-label={`Table: ${head.join(", ")}`} tabIndex={0}>
                <table className="min-w-[36rem]">
                  <thead>
                    <tr>
                      {head.map((cell) => (
                        <th key={cell} scope="col" className="font-semibold text-ink">
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td key={c}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
        }
      })}
    </div>
  );
}

/** "On this page" links for the level-2 headings. */
export function LegalContents({ blocks }: { blocks: LegalBlock[] }) {
  const headings = blocks.filter((b): b is Extract<LegalBlock, { type: "heading" }> => b.type === "heading" && b.level === 2);
  return (
    <nav aria-label="On this page">
      <p className="eyebrow text-ink-faint">On this page</p>
      <ol className="mt-5 space-y-2.5 border-l border-line pl-5 text-[0.875rem] leading-snug">
        {headings.map((h) => (
          <li key={h.text}>
            <a href={`#${slugify(h.text)}`} className="text-ink-soft transition-colors hover:text-plum-700">
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
