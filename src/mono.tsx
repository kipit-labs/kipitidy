import type { ReactNode } from "react";

/** Inline code: a command, a path, an env var. */
export function Mono({ children }: { children: ReactNode }) {
  return <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{children}</code>;
}

/** Renders the `code` spans of plain text (e.g. help text from an API) as `Mono`. */
export function withCode(text: string) {
  return text.split("`").map((part, i) => (i % 2 ? <Mono key={i}>{part}</Mono> : part));
}
