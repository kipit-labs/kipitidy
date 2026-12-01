import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "./button.js"
import { FloatingInput } from "./floating-input.js"

type ListInputProps = Omit<React.ComponentProps<"input">, "value" | "onChange" | "size" | "placeholder"> & {
  label: string
  /** Each row's own label, e.g. (i) => `Redirect URI ${i + 1}`. */
  itemLabel?: (index: number) => string
  values: string[]
  /** Called with the filled rows; a row being cleared stays as "" until it loses focus. */
  onChange: (values: string[]) => void
  removeLabel?: (value: string) => string
  description?: React.ReactNode
  placeholder?: string
  /** Only the first row is required. */
  required?: boolean
}

/**
 * A list of values typed one per field: an empty field always waits at the end, so filling it makes room for the
 * next. Filled rows have a remove button; a row emptied by hand goes away when it loses focus.
 */
function ListInput({
  label,
  itemLabel = (i) => `${label} ${i + 1}`,
  values,
  onChange,
  removeLabel = (v) => `Remove ${v}`,
  description,
  required,
  className,
  ...props
}: ListInputProps) {
  const titleId = React.useId()
  const descriptionId = React.useId()
  const rows = [...values, ""]
  // Stable keys, so removing a row doesn't hand its neighbour's focus and text to another field.
  const keys = React.useRef<number[]>([])
  const next = React.useRef(0)
  keys.current = keys.current.slice(0, rows.length)
  while (keys.current.length < rows.length) keys.current.push(next.current++)
  const set = (i: number, v: string) => onChange(i === values.length ? [...values, v] : values.map((old, j) => (j === i ? v : old)))
  const remove = (i: number) => {
    keys.current.splice(i, 1)
    onChange(values.filter((_, j) => j !== i))
  }

  return (
    <div
      data-slot="list-input"
      role="group"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn("space-y-2", className)}
    >
      <p id={titleId} className="text-sm font-medium">
        {label}
      </p>
      {rows.map((v, i) => (
        <div key={keys.current[i]} className="flex items-center gap-1">
          <FloatingInput
            {...props}
            className="flex-1"
            size="sm"
            label={itemLabel(i)}
            required={required && i === 0}
            value={v}
            onChange={(e) => set(i, e.target.value)}
            onBlur={(e) => {
              if (v === "" && i < values.length) remove(i)
              props.onBlur?.(e)
            }}
          />
          {i < values.length ? (
            <Button type="button" variant="ghost" size="icon-sm" aria-label={removeLabel(v)} title={removeLabel(v)} onClick={() => remove(i)}>
              <XIcon />
            </Button>
          ) : (
            // Keeps the last field as wide as the others.
            <span aria-hidden className="size-8 shrink-0" />
          )}
        </div>
      ))}
      {description && (
        <p id={descriptionId} className="px-1 text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}

export { ListInput }
export type { ListInputProps }
