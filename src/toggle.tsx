"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Toggle as TogglePrimitive } from "radix-ui"

import { NameTip } from "./name-tip.js"
import { Tipped } from "./tooltip-context.js"

// Sizes are Button's (button.tsx), so the two line up side by side. Pressed swaps text and background, in both themes:
// a hovered one only gets a grey. An app restyles it with `aria-pressed:` classes, so no `dark:` one here applies then.
const toggleVariants = cva(
  "group/toggle touch-target inline-flex shrink-0 items-center justify-center rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none select-none hover:bg-muted hover:text-foreground active:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:opacity-90 aria-pressed:active:opacity-75 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-border bg-background bg-clip-padding dark:not-aria-pressed:border-input dark:not-aria-pressed:bg-input/30 dark:not-aria-pressed:hover:bg-input/50 dark:not-aria-pressed:active:bg-input/80",
      },
      size: {
        default:
          "h-9 min-w-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-7 min-w-7 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 min-w-8 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-sm has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-10 min-w-10 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        field: "h-14 min-w-14 gap-2 rounded-xl px-5 text-base has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-9",
        "icon-xs": "size-7 rounded-[min(var(--radius-md),10px)] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-[min(var(--radius-md),12px)]",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** Whether something to render holds a text, as far as elements tell. */
const hasText = (node: React.ReactNode): boolean =>
  React.Children.toArray(node).some((x) => (React.isValidElement<React.PropsWithChildren>(x) ? hasText(x.props.children) : true))

function Toggle({
  className,
  variant = "default",
  size = "default",
  tooltip = true,
  title,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants> & {
    /** One showing an icon alone has its `title`, else its `aria-label`, as a tooltip; false leaves it off. */
    tooltip?: boolean
  }) {
  // An icon alone in a size for texts counts: there was no icon size before 0.22.
  const isIcon = size?.startsWith("icon") || (!props.asChild && !hasText(props.children))
  const iconTitle = isIcon ? title : undefined
  if (iconTitle) props["aria-label"] ??= iconTitle
  const toggle = (
    <Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      title={iconTitle ? undefined : title}
      {...props}
    />
  )
  if (!isIcon || !tooltip) return toggle
  return (
    <NameTip title={iconTitle} name={props["aria-label"]}>
      {toggle}
    </NameTip>
  )
}

/** Radix's, whose data-state (on, off) a tooltip around it would replace by its own (closed, delayed-open). */
function Root({ "data-state": state, ...props }: React.ComponentProps<typeof TogglePrimitive.Root> & { "data-state"?: string }) {
  const tipped = React.useContext(Tipped)
  return <TogglePrimitive.Root {...(state !== undefined && !tipped && { "data-state": state })} {...props} />
}

export { Toggle, toggleVariants }
