import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const calloutVariants = cva("overflow-hidden rounded-xl border text-sm", {
  variants: {
    tone: {
      neutral: "[&>h3]:bg-muted/50",
      warning: "border-warning/40 [&>h3]:bg-warning/10 [&>h3]:text-warning",
      danger: "border-destructive/40 [&>h3]:bg-destructive/10 [&>h3]:text-destructive",
    },
  },
  defaultVariants: { tone: "neutral" },
})

/**
 * What an action does, in a box under a coloured title: what a dialog's button breaks, or needs attention. The children
 * go to its edges, so rows can be divided; `role="alert"` when it shows up after the dialog opened.
 */
function Callout({
  icon: Icon,
  title,
  tone,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> &
  VariantProps<typeof calloutVariants> & {
    icon: React.ComponentType<{ className?: string }>
    title: React.ReactNode
  }) {
  return (
    <section data-slot="callout" className={cn(calloutVariants({ tone }), className)} {...props}>
      <h3 className="flex items-center gap-2 px-3 py-2 font-medium">
        <Icon className="size-4 shrink-0" />
        {title}
      </h3>
      {children}
    </section>
  )
}

export { Callout }
