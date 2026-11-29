import * as React from "react"
import { cn } from "cn"
import { Slot } from "radix-ui"

/**
 * A card that is one link, e.g. "History ›": padded, with a hover background and a focus ring. Pass the app's link
 * with `asChild`: `<LinkCard asChild><Link to="/history">…</Link></LinkCard>`.
 */
function LinkCard({ className, asChild = false, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="link-card"
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl bg-card p-4 text-sm text-card-foreground ring-1 ring-foreground/10 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}

export { LinkCard }
