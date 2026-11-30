import * as React from "react"
import { cn } from "cn"
import { Slot } from "radix-ui"
import { ChevronRightIcon } from "lucide-react"

/**
 * A card that is one link, e.g. "History ›": padded, with a hover background and a focus ring. Pass the app's link
 * with `asChild`: `<LinkCard asChild icon={History} heading="History" description="Every past workout"><Link
 * to="/history" /></LinkCard>`. With a `heading` it lays out icon, title, description and a trailing chevron; without,
 * the children are the whole content.
 */
function LinkCard({
  className,
  asChild = false,
  icon: Icon,
  heading,
  description,
  children,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
  icon?: React.ComponentType<{ className?: string }>
  heading?: React.ReactNode
  description?: React.ReactNode
}) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="link-card"
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl bg-card p-4 text-sm text-card-foreground ring-1 ring-foreground/10 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    >
      {Icon && <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />}
      {heading != null && (
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{heading}</span>
          {description != null && <span className="block text-muted-foreground">{description}</span>}
        </span>
      )}
      <Slot.Slottable>{children}</Slot.Slottable>
      {heading != null && <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
    </Comp>
  )
}

export { LinkCard }
