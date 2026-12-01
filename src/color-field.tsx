import * as React from "react"
import { cn } from "cn"

import { FloatingInput } from "./floating-input.js"

const hexRe = /^#[0-9a-f]{6}$/i

/** A few accents that read well on both themes. */
const defaultSwatches = ["#4f46e5", "#2563eb", "#0891b2", "#059669", "#d97706", "#e11d48", "#7c3aed"]

type ColorFieldProps = {
  label: string
  description?: React.ReactNode
  /** A #rrggbb colour, or "" for the app's own. */
  value: string
  onChange: (value: string) => void
  /** Names the "" choice, e.g. "Same as light"; also the hex field's placeholder. */
  emptyLabel: string
  swatches?: string[]
  hexLabel?: string
  pickLabel?: string
  /** Under the hex field while it holds something other than #rrggbb. */
  invalidMessage?: React.ReactNode
  className?: string
}

/**
 * A colour: an "app's own" swatch, a few presets, the system picker, and a hex field to type one. The value is ""
 * or what was typed (lowercased); check it is #rrggbb before saving.
 */
function ColorField({
  label,
  description,
  value,
  onChange,
  emptyLabel,
  swatches = defaultSwatches,
  hexLabel = "Hex",
  pickLabel = "Pick a colour",
  invalidMessage = "Like #4f46e5.",
  className,
}: ColorFieldProps) {
  const titleId = React.useId()
  const ok = value === "" || hexRe.test(value)
  const swatch = (selected: boolean) =>
    cn(
      "size-7 rounded-full ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring",
      selected && "ring-2 ring-foreground"
    )

  return (
    <div data-slot="color-field" role="group" aria-labelledby={titleId} className={cn("space-y-3", className)}>
      <div>
        <p id={titleId} className="text-sm font-medium">
          {label}
        </p>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          title={emptyLabel}
          aria-label={emptyLabel}
          aria-pressed={value === ""}
          onClick={() => onChange("")}
          className={cn(swatch(value === ""), "border bg-[linear-gradient(135deg,#fafafa_50%,#18181b_50%)]")}
        />
        {swatches.map((c) => (
          <button
            key={c}
            type="button"
            title={c}
            aria-label={c}
            aria-pressed={value === c}
            onClick={() => onChange(c)}
            className={swatch(value === c)}
            style={{ background: c }}
          />
        ))}
        <label
          title={pickLabel}
          className="relative size-7 cursor-pointer overflow-hidden rounded-full border ring-offset-2 ring-offset-background has-focus-visible:ring-2 has-focus-visible:ring-ring"
        >
          <input
            type="color"
            aria-label={pickLabel}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            value={hexRe.test(value) ? value : swatches[0] ?? "#000000"}
            onChange={(e) => onChange(e.target.value)}
          />
          <span className="block size-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" />
        </label>
      </div>
      <FloatingInput
        label={hexLabel}
        aria-label={`${label}, ${hexLabel}`}
        size="sm"
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        placeholder={emptyLabel}
        value={value}
        onChange={(e) => onChange(e.target.value.trim().toLowerCase())}
        aria-invalid={!ok}
        description={ok ? undefined : <span className="text-destructive">{invalidMessage}</span>}
      />
    </div>
  )
}

export { ColorField }
export type { ColorFieldProps }
