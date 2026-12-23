import { cn } from "cn"

/** A file's name or path on one line: too long, it is cut before its extension, whole on hover and to screen readers. */
function FileName({ name, className }: { name: string; className?: string }) {
  const ext = /[^/](\.[^./\s]{1,8})$/.exec(name)?.[1] ?? ""
  return (
    <span data-slot="file-name" className={cn("flex min-w-0", className)} title={name}>
      <span className="truncate">{ext ? name.slice(0, -ext.length) : name}</span>
      {ext && <span className="shrink-0">{ext}</span>}
    </span>
  )
}

export { FileName }
