import * as React from "react"
import { cn } from "cn"
import { ArrowLeftIcon } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb.js"
import { Separator } from "./separator.js"
import { SidebarTrigger } from "./sidebar.js"

/** A step of the breadcrumb. `link` is the app's own link, e.g. `<Link to="/projects" />`: it gets the label. The
 * last crumb is the current page and needs none. */
type TopBarCrumb = { label: React.ReactNode; link?: React.ReactElement }

/**
 * A page's top bar, sticky: sidebar button, breadcrumb and actions. On phones only the current crumb shows, after an
 * arrow back to the closest crumb with a `link`. The breadcrumb stands in for a visible title, so the bar gives screen readers an `sr-only` h1: `title`, else the last
 * crumb's label when it is a string. Needs a `SidebarProvider` (`AppShell` has one) unless `trigger` is false.
 */
function TopBar({
  crumbs,
  title,
  actions,
  trigger = true,
  triggerLabel,
  className,
  ...props
}: Omit<React.ComponentProps<"header">, "title"> & {
  crumbs: TopBarCrumb[]
  title?: string
  actions?: React.ReactNode
  /** `"md"`: from `md` only, for an `AppShell` whose phones have the tab bar. */
  trigger?: boolean | "md"
  /** Screen-reader text of the sidebar button. */
  triggerLabel?: string
}) {
  const current = crumbs[crumbs.length - 1]?.label
  const heading = title ?? (typeof current === "string" ? current : undefined)
  const parent = crumbs.slice(0, -1).filter((c) => c.link).pop()
  const md = trigger === "md" && "max-md:hidden"
  return (
    <header
      data-slot="top-bar"
      className={cn(
        "sticky top-0 z-20 shrink-0 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur",
        className
      )}
      {...props}
    >
      {heading && <h1 className="sr-only">{heading}</h1>}
      <div className="flex min-h-14 flex-wrap items-center gap-2 px-3 py-2 sm:px-6">
        {trigger && (
          <>
            <SidebarTrigger label={triggerLabel} className={cn(md)} />
            <Separator orientation="vertical" className={cn("mr-1 data-vertical:h-4 data-vertical:self-center", md)} />
          </>
        )}
        <Breadcrumb className="min-w-0 flex-1">
          <BreadcrumbList className="flex-nowrap">
            {parent?.link && (
              <BreadcrumbItem className="sm:hidden">
                <BreadcrumbLink asChild className="-my-2 -ml-1 p-2">
                  {React.cloneElement(
                    parent.link,
                    undefined,
                    <>
                      <ArrowLeftIcon className="size-4" aria-hidden />
                      <span className="sr-only">{parent.label}</span>
                    </>
                  )}
                </BreadcrumbLink>
              </BreadcrumbItem>
            )}
            {crumbs.map((crumb, i) => {
              const last = i === crumbs.length - 1
              return (
                <React.Fragment key={i}>
                  <BreadcrumbItem className={last ? "min-w-0" : "max-sm:hidden"}>
                    {last ? (
                      <BreadcrumbPage className="flex min-w-0 items-center gap-2 truncate">{crumb.label}</BreadcrumbPage>
                    ) : crumb.link ? (
                      <BreadcrumbLink asChild>{React.cloneElement(crumb.link, undefined, crumb.label)}</BreadcrumbLink>
                    ) : (
                      <span>{crumb.label}</span>
                    )}
                  </BreadcrumbItem>
                  {!last && <BreadcrumbSeparator className="max-sm:hidden" />}
                </React.Fragment>
              )
            })}
          </BreadcrumbList>
        </Breadcrumb>
        {actions && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-1.5">{actions}</div>}
      </div>
    </header>
  )
}

/** A page's content under its `TopBar`. */
function PageBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="page-body"
      className={cn("mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8", className)}
      {...props}
    />
  )
}

export { TopBar, PageBody, type TopBarCrumb }
