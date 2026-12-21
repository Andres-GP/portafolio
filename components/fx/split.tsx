import { Fragment, type CSSProperties, type ElementType } from "react";
import { cn } from "@/lib/utils";

/**
 * Headline that resolves word by word, blurred → sharp (AlphacaHub RevealText), when it scrolls into view.
 * Server-rendered: the words exist in the HTML for SEO and no-JS; only the animation needs JS.
 */
export function Split({ text, as: Tag = "span", className, base = 0, style }: { text: string; as?: ElementType; className?: string; base?: number | string; style?: CSSProperties }) {
  const words = text.split(" ");
  return (
    <Tag className={cn("split", className)} data-io style={{ ...style, ["--base" as string]: typeof base === "number" ? `${base}ms` : base }}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden className="split-w" style={{ ["--i" as string]: i }}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Lines that slide up from behind a mask. */
export function MaskLines({ lines, className, base = 0, immediate }: { lines: React.ReactNode[]; className?: string; base?: number | string; immediate?: boolean }) {
  // `immediate`: above-the-fold copy animates from CSS alone (no wait for hydration → better LCP).
  return (
    <span className={cn("block", immediate && "in", className)} data-io style={{ ["--base" as string]: typeof base === "number" ? `${base}ms` : base }}>
      {lines.map((l, i) => (
        <span key={i} className="mask">
          <span style={{ ["--i" as string]: i }}>{l}</span>
        </span>
      ))}
    </span>
  );
}
