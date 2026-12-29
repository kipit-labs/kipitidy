"use client"

import * as React from "react"
import { cn } from "cn"

/**
 * A one-time code, one box per digit. The boxes are drawn over a single real input, so pasting, autofill (iOS's, the
 * password managers') and screen readers work as in any field. Anything but digits is dropped ("123 456" pastes).
 */
function OtpInput({
  label,
  value,
  onValueChange,
  onComplete,
  length = 6,
  description,
  error,
  id,
  className,
  onFocus,
  onBlur,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "maxLength" | "size"> & {
  label: string
  value: string
  /** The digits typed so far, at most `length`. */
  onValueChange: (value: string) => void
  /** The last digit was just entered, e.g. to submit without a click. */
  onComplete?: (value: string) => void
  length?: number
  /** Helper text under the boxes. */
  description?: React.ReactNode
  /** Why the code is refused: marks the boxes invalid and replaces the description. */
  error?: React.ReactNode
}) {
  const generatedId = React.useId()
  const inputId = id ?? generatedId
  const descriptionId = description || error ? `${inputId}-description` : undefined
  const invalid = error ? true : props["aria-invalid"]
  const [focused, setFocused] = React.useState(false)
  const active = focused ? Math.min(value.length, length - 1) : -1
  return (
    <div data-slot="otp-input" className={cn("space-y-1.5", className)}>
      <label htmlFor={inputId} className="block px-1 text-xs text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={`[0-9]{${length}}`}
          spellCheck={false}
          {...props}
          id={inputId}
          value={value}
          aria-invalid={invalid}
          aria-describedby={descriptionId}
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "").slice(0, length)
            onValueChange(next)
            if (next.length === length && next !== value) onComplete?.(next)
          }}
          // The caret isn't drawn: it stays after the last digit, unless everything is selected.
          onSelect={(event) => {
            const { selectionStart: start, selectionEnd: end, value: text } = event.currentTarget
            if (start !== text.length && !(start === 0 && end === text.length)) event.currentTarget.setSelectionRange(text.length, text.length)
          }}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            onBlur?.(event)
          }}
          className="peer absolute inset-0 size-full rounded-xl bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
        />
        <div aria-hidden className="pointer-events-none relative flex gap-2 peer-disabled:opacity-60">
          {Array.from({ length }, (_, i) => (
            <div
              key={i}
              data-active={i === active || undefined}
              data-invalid={(invalid && invalid !== "false") || undefined}
              className="flex h-14 min-w-0 flex-1 items-center justify-center rounded-xl border border-input bg-background font-mono text-xl transition-[box-shadow,border-color] data-invalid:border-destructive data-active:border-ring data-active:ring-3 data-active:ring-ring/50"
            >
              {value[i] ?? (i === active && <span className="h-6 w-px animate-caret-blink bg-foreground motion-reduce:animate-none" />)}
            </div>
          ))}
        </div>
      </div>
      {(error || description) && (
        <p id={descriptionId} className={cn("px-1 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
          {error || description}
        </p>
      )}
    </div>
  )
}

export { OtpInput }
