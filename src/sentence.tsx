import * as React from "react"
import { cn } from "cn"
import { Select as SelectPrimitive, Tooltip as TooltipPrimitive } from "radix-ui"
import { ChevronDownIcon } from "lucide-react"

import { numberOnly } from "./number-only.js"
import { SelectContent, SelectItem } from "./select.js"

/** The id of the sentence's help, which describes each of its fields. */
const DescriptionContext = React.createContext<string | undefined>(undefined)

const chip = (invalid: boolean) =>
  cn(
    "mx-0.5 inline-flex h-7 max-w-full items-center gap-1 rounded-md border px-2 text-base leading-6 font-semibold whitespace-nowrap transition-[color,background-color,box-shadow,border-color] outline-none focus-within:ring-3 data-open:ring-3",
    "disabled:pointer-events-none disabled:opacity-50 has-disabled:pointer-events-none has-disabled:opacity-50",
    invalid
      ? "border-destructive bg-destructive/10 focus-within:ring-destructive/20 data-open:ring-destructive/20 dark:focus-within:ring-destructive/40 dark:data-open:ring-destructive/40"
      : "border-transparent bg-muted not-focus-within:hover:bg-input focus-within:border-ring focus-within:bg-transparent focus-within:ring-ring/50 data-open:border-ring data-open:bg-transparent data-open:ring-ring/50"
  )

const describedBy = (...ids: React.ReactNode[]) => ids.filter(Boolean).join(" ") || undefined

const isInvalid = (value: React.AriaAttributes["aria-invalid"]) => !!value && value !== "false"

/**
 * One to three linked settings read as a rule: "Keep the last [7] backups".
 * Its fields are SentenceInput and SentenceSelect, between the words.
 */
function Sentence({
  description,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Helper text under the sentence. */
  description?: React.ReactNode
}) {
  const id = React.useId()
  return (
    <DescriptionContext value={description ? id : undefined}>
      <div data-slot="sentence" className={cn("space-y-1", className)} {...props}>
        <p className="text-base leading-9">{children}</p>
        {description && (
          <p id={id} className="text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </DescriptionContext>
  )
}

/**
 * A field and why its value is refused: a bubble pointing at it while it has
 * the focus or the pointer, so it covers the words around only meanwhile.
 */
function Refusal({ id, error, children }: { id: string; error: React.ReactNode; children: React.ReactNode }) {
  const [shown, setShown] = React.useState(false)
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root open={!!error && shown}>
        <TooltipPrimitive.Trigger asChild>
          <span
            className="inline-flex max-w-full"
            onFocus={() => setShown(true)}
            onInput={() => setShown(true)}
            onBlur={() => setShown(false)}
            onPointerEnter={() => setShown(true)}
            onPointerLeave={(e) => setShown(e.currentTarget.contains(document.activeElement))}
          >
            {children}
            {error && <span id={id} className="sr-only">{error}</span>}
          </span>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side="bottom"
            sideOffset={4}
            collisionPadding={8}
            onEscapeKeyDown={() => setShown(false)}
            className="pointer-events-none z-50 w-fit max-w-64 origin-(--radix-tooltip-content-transform-origin) rounded-md bg-destructive px-2.5 py-1 text-sm font-medium text-balance text-background shadow-md animate-in fade-in-0 zoom-in-95 slide-in-from-top-1"
          >
            {error}
            <TooltipPrimitive.Arrow width={12} height={6} className="fill-destructive" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

/** Shift+Arrow moves a number by ten steps; the browser already does one. */
function stepByTen(e: React.KeyboardEvent<HTMLInputElement>) {
  const input = e.currentTarget
  if (input.type !== "number" || !e.shiftKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return
  e.preventDefault()
  if (input.readOnly) return
  const by = (Number(input.step) || 1) * (e.key === "ArrowUp" ? 10 : -10)
  const min = input.min === "" ? -Infinity : Number(input.min)
  const max = input.max === "" ? Infinity : Number(input.max)
  const next = Math.min(max, Math.max(min, (input.valueAsNumber || 0) + by))
  // The prototype's setter, then an input event: React's onChange only fires for a value it didn't see being set.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, String(Number(next.toFixed(6))))
  input.dispatchEvent(new Event("input", { bubbles: true }))
}

/**
 * A value typed inside a Sentence, as wide as what it holds. `type="number"`
 * for a number (step="any" takes decimals and still moves by one).
 */
function SentenceInput({
  suffix,
  error,
  className,
  placeholder = "—",
  onFocus,
  onKeyDown,
  ...props
}: React.ComponentProps<"input"> & {
  /** Names the field: the words around it aren't its label. */
  "aria-label": string
  /** Unit after the value, e.g. "%" or "€". */
  suffix?: React.ReactNode
  /** Why the value is refused: marks the field invalid and points at it. */
  error?: React.ReactNode
}) {
  const errorId = React.useId()
  const help = React.use(DescriptionContext)
  const invalid = error ? true : props["aria-invalid"]
  return (
    <Refusal id={errorId} error={error}>
      <label data-slot="sentence-input" className={cn(chip(isInvalid(invalid)), "cursor-text", className)}>
        <input
          placeholder={placeholder}
          aria-describedby={describedBy(error && errorId, help)}
          onFocus={(e) => {
            e.currentTarget.select()
            onFocus?.(e)
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e)
            if (!e.defaultPrevented) stepByTen(e)
          }}
          // Browsers without field-sizing get a fixed width.
          className="field-sizing-content min-w-[1ch] [appearance:textfield] bg-transparent tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground not-supports-[field-sizing:content]:w-[8ch] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          {...props}
          {...numberOnly(props)}
          aria-invalid={invalid}
        />
        {suffix && <span className="font-normal text-muted-foreground">{suffix}</span>}
      </label>
    </Refusal>
  )
}

/** A choice made inside a Sentence. */
function SentenceSelect({
  options,
  error,
  placeholder = "—",
  className,
  "aria-label": label,
  "aria-invalid": ariaInvalid,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.Root>, "children"> & {
  options: { value: string; label: React.ReactNode }[]
  /** Names the field: the words around it aren't its label. */
  "aria-label": string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  /** Why the choice is refused: marks the field invalid and points at it. */
  error?: React.ReactNode
  placeholder?: React.ReactNode
  className?: string
}) {
  const errorId = React.useId()
  const help = React.use(DescriptionContext)
  const invalid = error ? true : ariaInvalid
  return (
    <SelectPrimitive.Root {...props}>
      <Refusal id={errorId} error={error}>
        <SelectPrimitive.Trigger
          data-slot="sentence-select"
          aria-label={label}
          aria-invalid={invalid}
          aria-describedby={describedBy(error && errorId, help)}
          className={cn(chip(isInvalid(invalid)), "data-placeholder:font-normal data-placeholder:text-muted-foreground", className)}
        >
          {/* Text first: an option starting with an icon would sit on the icon's bottom instead of the words' baseline. */}
          <span aria-hidden className="-mr-1">
            {"\u200b"}
          </span>
          <span className="truncate">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <SelectPrimitive.Icon asChild>
            <ChevronDownIcon className="pointer-events-none size-3.5 shrink-0 text-muted-foreground" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
      </Refusal>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectPrimitive.Root>
  )
}

export { Sentence, SentenceInput, SentenceSelect }
