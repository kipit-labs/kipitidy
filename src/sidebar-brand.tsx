import * as React from "react"
import { cn } from "cn"

/**
 * The top of the sidebar (`AppShell`'s `header`): the app's logo, name and running version, the same in every app.
 * Icon mode keeps the logo alone.
 */
function SidebarBrand({
  logo,
  name,
  version,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** An `<img alt="">` or an svg: it fills the 28px tile. */
  logo: React.ReactNode
  name: string
  /** Without the "v", e.g. "0.13.0". */
  version: string
}) {
  return (
    <div
      data-slot="sidebar-brand"
      className={cn(
        "flex min-w-0 items-center gap-2 px-2 py-1.5 font-heading font-semibold group-data-[collapsible=icon]:px-0.5",
        className
      )}
      {...props}
    >
      <span className="flex size-7 shrink-0 *:size-full *:object-contain">{logo}</span>
      <span className="truncate animate-in duration-200 fade-in-0 group-data-[collapsible=icon]:hidden">{name}</span>
      <span className="shrink-0 animate-in duration-200 fade-in-0 font-sans text-xs font-normal text-muted-foreground tabular-nums group-data-[collapsible=icon]:hidden">
        v{version}
      </span>
    </div>
  )
}

export { SidebarBrand }
