import * as React from "react"
import { cn } from "cn"
import { Select as SelectPrimitive } from "radix-ui"
import { ChevronDownIcon } from "lucide-react"

import { SelectContent, SelectGroup, SelectItem, SelectLabel } from "./select.js"
import { Spinner } from "./spinner.js"

/** `group`: options next to each other with the same group are listed under it. */
type Option = { value: string; label: React.ReactNode; group?: string }

type FloatingSelectProps = {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: Option[]
  /** Helper text under the field. */
  description?: React.ReactNode
  disabled?: boolean
  /** Options are still loading: a spinner replaces the chevron. */
  loading?: boolean
  id?: string
  className?: string
  /** "sm" is a compact field, as tall as a large button. */
  size?: "default" | "sm"
}

/**
 * Select styled like FloatingInput: the label rests in the middle until a
 * value is picked, then floats to the top.
 */
function FloatingSelect({
  label,
  value,
  onValueChange,
  options,
  description,
  disabled,
  loading,
  id,
  className,
  size = "default",
}: FloatingSelectProps) {
  const sm = size === "sm"
  const generatedId = React.useId()
  const triggerId = id ?? generatedId
  const descriptionId = description ? `${triggerId}-description` : undefined

  return (
    <div data-slot="floating-select" className={cn("group/field space-y-1.5", className)}>
      <SelectPrimitive.Root value={value} onValueChange={onValueChange} disabled={disabled}>
        <div className="relative">
          <SelectPrimitive.Trigger
            id={triggerId}
            aria-describedby={descriptionId}
            className={cn(
              "peer flex w-full min-w-0 items-center justify-between gap-2 border border-input bg-transparent text-left transition-[color,box-shadow,border-color] outline-none",
              sm ? "h-10 rounded-lg px-3 pt-3.5 pb-1 text-sm" : "h-14 rounded-xl px-4 pt-5 pb-1.5 text-base",
              "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
              "disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-60 dark:bg-input/30 dark:hover:bg-input/50 dark:disabled:bg-input/80",
              "*:data-[slot=select-value]:line-clamp-1"
            )}
          >
            <SelectPrimitive.Value data-slot="select-value" />
            <SelectPrimitive.Icon asChild>
              {loading ? (
                <Spinner className={cn("pointer-events-none shrink-0 text-muted-foreground", sm ? "-mt-2.5" : "-mt-3.5")} />
              ) : (
                <ChevronDownIcon className={cn("pointer-events-none size-4 shrink-0 text-muted-foreground", sm ? "-mt-2.5" : "-mt-3.5")} />
              )}
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
          <label
            htmlFor={triggerId}
            className={cn(
              "pointer-events-none absolute origin-left text-muted-foreground transition-all select-none peer-focus-visible:text-foreground peer-disabled:opacity-60",
              sm ? "left-3" : "left-4",
              !value ? cn("top-1/2 -translate-y-1/2", sm ? "text-sm" : "text-base") : sm ? "top-1 text-[10px]" : "top-2 text-xs"
            )}
          >
            {label}
          </label>
        </div>
        {/* Long labels wrap rather than push the list past the screen (phones). */}
        <SelectContent className="max-w-(--radix-select-content-available-width) rounded-xl">
          {groupRuns(options).map((run) => {
            const items = run.map((o) => (
              <SelectItem key={o.value} value={o.value} className="rounded-md py-2">
                {o.label}
              </SelectItem>
            ))
            const group = run[0].group
            return group ? (
              <SelectGroup key={`${group}:${run[0].value}`}>
                <SelectLabel>{group}</SelectLabel>
                {items}
              </SelectGroup>
            ) : (
              <React.Fragment key={run[0].value}>{items}</React.Fragment>
            )
          })}
        </SelectContent>
      </SelectPrimitive.Root>
      {description && (
        <p id={descriptionId} className="px-1 text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}

/** Consecutive options of the same group, together. */
const groupRuns = (options: Option[]) =>
  options.reduce<Option[][]>((runs, o) => {
    const last = runs.at(-1)
    if (last && last[0].group === o.group) last.push(o)
    else runs.push([o])
    return runs
  }, [])

export { FloatingSelect }
export type { Option as FloatingSelectOption }
