import * as React from "react";

/**
 * Splits text inside `children` into masked words for the word-by-word
 * reveal (`.intro-words` on load, `data-reveal="words"` on scroll).
 *
 * Handles plain strings, fragments/arrays and one level of elements whose
 * children are strings (e.g. `<span className="text-slate-2">…</span>`), so
 * existing headings keep their markup. Anything else is passed through.
 * Server-safe: no hooks.
 */
export function SplitWords({ children }: { children: React.ReactNode }) {
  const counter = { i: 0 };
  return <>{split(children, counter)}</>;
}

function split(node: React.ReactNode, counter: { i: number }): React.ReactNode {
  if (typeof node === "string") {
    return node.split(/(\s+)/).map((part, k) => {
      if (part === "") return null;
      if (/^\s+$/.test(part)) return part;
      const wi = counter.i++;
      return (
        <span key={`w${wi}-${k}`} className="w">
          <span style={{ "--wi": wi } as React.CSSProperties}>{part}</span>
        </span>
      );
    });
  }
  if (Array.isArray(node)) return node.map((n, k) => <React.Fragment key={k}>{split(n, counter)}</React.Fragment>);
  if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.props.children !== undefined) {
    return React.cloneElement(node, undefined, split(node.props.children, counter));
  }
  return node;
}

/** Inline style helper for the `--d` (delay) motion variable. */
export function delay(ms: number): React.CSSProperties {
  return { "--d": `${ms}ms` } as React.CSSProperties;
}
