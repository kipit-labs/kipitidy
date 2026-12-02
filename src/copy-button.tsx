import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "./button.js"

function CopyButton({ value, label = "Copy", onCopy }: { value: string; label?: string; onCopy?: () => void }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      onClick={() => {
        navigator.clipboard.writeText(value)
        setCopied(true)
        onCopy?.()
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}

/** A value in a bordered box with a copy button, e.g. a token or a URL. */
function CopyField({ value, label, onCopy }: { value: string; label?: string; onCopy?: () => void }) {
  return (
    <div className="flex items-center gap-1 rounded-lg border bg-muted/40 py-1 pr-1 pl-2.5">
      <code className="flex-1 font-mono text-xs break-all">{value}</code>
      <CopyButton value={value} label={label} onCopy={onCopy} />
    </div>
  )
}

/** Label/value pairs, each value copyable, e.g. a database's connection details. */
function CopyList({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <dl className="grid grid-cols-[6rem_1fr] items-center gap-x-3 gap-y-1.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="flex items-center gap-1 font-mono text-xs break-all">
            <span className="flex-1">{v}</span>
            <CopyButton value={v} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

export { CopyButton, CopyField, CopyList }
