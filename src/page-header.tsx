import * as React from "react"
import { cn } from "cn"
import { Slot } from "radix-ui"
import { ChevronLeftIcon } from "lucide-react"

/**
 * A page's title block: optional back link, title, description and actions. The actions sit on the right from `sm`
 * and go under the title below it.
 */
function PageHeader({
  title,
  description,
  back,
  actions,
  className,
  ...props
}: Omit<React.ComponentProps<"header">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** The app's own link, e.g. `<Link to="/projects">Projects</Link>`: it gets the back arrow and the styling. */
  back?: React.ReactElement
  actions?: React.ReactNode
}) {
  return (
    <header
      data-slot="page-header"
      className={cn("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6", className)}
      {...props}
    >
      <div className="min-w-0 space-y-1">
        {back && (
          <Slot.Root
            data-slot="page-header-back"
            className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4"
          >
            <ChevronLeftIcon aria-hidden />
            <Slot.Slottable>{back}</Slot.Slottable>
          </Slot.Root>
        )}
        <h1 className="font-heading text-2xl font-semibold tracking-tight wrap-break-word">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{actions}</div>}
    </header>
  )
}

export { PageHeader }
