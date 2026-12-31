"use client"

import * as React from "react"
import { cn } from "cn"
import { Slot } from "radix-ui"
import { ChevronRightIcon, MenuIcon } from "lucide-react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "./sidebar.js"
import { TooltipProvider } from "./tooltip.js"
import { useIsMobile } from "./use-mobile.js"

type AppShellItem = {
  label: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  /** This page, or the section holding it: highlighted in the sidebar and the tab bar (e.g. "History" on one workout's
   * page). With `current: false` it is announced as the current item (`aria-current="true"`), not the page; passed
   * alone it is the page too, since `current` defaults to it. */
  active?: boolean
  /** Exactly this page: highlighted, and announced as the current page (`aria-current="page"`). Defaults to `active`;
   * pass `false` on a section's item when you're on a page under it, so only the page's own link is the page. */
  current?: boolean
  /** A count or a dot, next to the label in the sidebar and on the icon in the tab bar. */
  badge?: React.ReactNode
  /** The badge for screen readers, read after the label (e.g. "3 requests"). Defaults to a string or number badge. */
  badgeLabel?: string
  /** `false`: only in the sidebar (and the phone's "More" sheet), not in the tab bar. Keep 3 or 4 tabs on it. */
  tab?: boolean
}

type AppShellGroup = {
  label?: React.ReactNode
  /** Folds under its label, closed unless the page is one of its own: for setup pages, not everyday ones. The icon rail
   * and the phone's "More" sheet show its items all the time. Needs a label. */
  fold?: boolean
  items: AppShellItem[]
}

/**
 * Renders one nav link with the app's router; spread nothing, the shell styles it through `Slot`. Prefer `Link` over
 * `NavLink`: NavLink sets `aria-current` from its own URL match. The shell passes `aria-current` "true" or "false" to
 * links that aren't `current`, so a NavLink matching a whole section is never announced as the page, but a `current`
 * NavLink is only announced when its URL matches too.
 */
type AppShellRenderLink = (item: AppShellItem, children: React.ReactNode) => React.ReactElement

const defaultRenderLink: AppShellRenderLink = (item, children) => <a href={item.href}>{children}</a>

const isCurrent = (item: AppShellItem) => item.current ?? item.active
const isHighlighted = (item: AppShellItem) => !!(item.active || isCurrent(item))
// "false" rather than undefined: a NavLink renders a missing aria-current as "page" when its URL matches.
const ariaCurrent = (item: AppShellItem) => (isCurrent(item) ? "page" : item.active ? "true" : "false") as "page" | "true" | "false"

/** The badge's text inside the link, so it is part of the link's name; the visible badge is hidden from readers. */
function BadgeText({ item }: { item: AppShellItem }) {
  if (item.badge == null) return null
  const label = item.badgeLabel ?? (typeof item.badge === "string" || typeof item.badge === "number" ? String(item.badge) : undefined)
  return label ? <span className="sr-only"> ({label})</span> : null
}

// Icon-only sidebar between md and lg, expanded from lg; the user's toggle holds until the breakpoint changes.
// Expanded on the server and while hydrating, so server and client markup match.
const LG = "(min-width: 64rem)"
function subscribeLg(onChange: () => void) {
  const mql = window.matchMedia(LG)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}
const useLg = () =>
  React.useSyncExternalStore(
    subscribeLg,
    () => window.matchMedia(LG).matches,
    () => true
  )

/**
 * The app frame: a `Sidebar` from `md`, a bottom tab bar below it, both from one `nav`. Items with `tab: false`, the
 * `header` and the `footer` are reached on phones through a "More" tab that opens them in a sheet from the bottom. Below `md` a
 * spacer after the content keeps it clear of the tab bar; `--tab-bar-height` (theme.css, 0 from `md`) lets fixed bars
 * sit above it. A "Skip to content" link comes first, and the nav is one `<nav>` landmark at each breakpoint. The
 * sidebar has its own `TooltipProvider` for the icon rail's labels.
 */
function AppShell({
  nav,
  renderLink = defaultRenderLink,
  header,
  footer,
  moreLabel = "More",
  navLabel = "Main",
  skipLabel = "Skip to content",
  variant = "inset",
  collapse,
  className,
  children,
}: {
  nav: AppShellGroup[]
  /** E.g. `(item, children) => <Link to={item.href}>{children}</Link>` (see `AppShellRenderLink` about NavLink).
   * Default: a plain `<a href>`. */
  renderLink?: AppShellRenderLink
  /** `SidebarBrand`, with a `SidebarSwitcher` under it if the app has one: the top of the sidebar. */
  header?: React.ReactNode
  /** `SidebarUser` and the like, at the bottom of the sidebar. */
  footer?: React.ReactNode
  moreLabel?: string
  /** The nav landmark's name, in the sidebar, the tab bar and the "More" sheet. */
  navLabel?: string
  skipLabel?: string
  variant?: React.ComponentProps<typeof Sidebar>["variant"]
  /** `"md"`: the sidebar shows icons only (labels in tooltips) from `md`, and expands from `lg`. */
  collapse?: "md"
  /** On the content (`SidebarInset`), e.g. its height and scrolling. */
  className?: string
  children?: React.ReactNode
}) {
  const items = nav.flatMap((group) => group.items)
  const tabs = items.filter((item) => item.tab !== false)
  const more = tabs.length < items.length || !!header || !!footer
  const isMobile = useIsMobile()
  // The phone's sheet holds what the tab bar doesn't.
  const groups = isMobile
    ? nav.map((group) => ({ ...group, items: group.items.filter((item) => item.tab === false) })).filter((group) => group.items.length > 0)
    : nav
  const mainId = React.useId()
  const lg = useLg()
  const [open, setOpen] = React.useState(lg)
  React.useEffect(() => setOpen(lg), [lg])
  return (
    <SidebarProvider {...(collapse && { open, onOpenChange: setOpen })}>
      <a
        href={`#${mainId}`}
        onClick={(event) => {
          // Focus rather than follow the hash, which a hash router would read as a route.
          event.preventDefault()
          document.getElementById(mainId)?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-3 focus:ring-ring/50 focus:outline-none"
      >
        {skipLabel}
      </a>
      <TooltipProvider>
        <Sidebar variant={variant} collapsible={collapse ? "icon" : undefined} mobileTitle={moreLabel} mobileSide="bottom">
          {/* Icon mode: the app's brand and footer are clipped to the rail rather than spilling over the content. */}
          {header && <SidebarHeader className="group-data-[collapsible=icon]:overflow-hidden">{header}</SidebarHeader>}
          <SidebarContent>
            <nav aria-label={navLabel}>
              {groups.map((group, i) => (
                <SidebarNavGroup key={i} group={group} renderLink={renderLink} />
              ))}
            </nav>
          </SidebarContent>
          {footer && <SidebarFooter className="group-data-[collapsible=icon]:overflow-hidden">{footer}</SidebarFooter>}
        </Sidebar>
      </TooltipProvider>
      <SidebarInset id={mainId} tabIndex={-1} className={cn("outline-none", className)}>
        {children}
        <div aria-hidden className="h-(--tab-bar-height) shrink-0 md:hidden" />
      </SidebarInset>
      {(tabs.length > 0 || more) && (
        <TabBar
          tabs={tabs}
          renderLink={renderLink}
          navLabel={navLabel}
          moreLabel={more ? moreLabel : undefined}
          moreActive={!tabs.some(isHighlighted) && items.some(isHighlighted)}
        />
      )}
    </SidebarProvider>
  )
}

function SidebarNavGroup({ group, renderLink }: { group: AppShellGroup; renderLink: AppShellRenderLink }) {
  const { isMobile, state } = useSidebar()
  const here = group.items.some(isHighlighted)
  const [open, setOpen] = React.useState(here)
  // Coming to one of its pages by a link elsewhere shows where that page is.
  React.useEffect(() => {
    if (here) setOpen(true)
  }, [here])
  const menu = (
    <SidebarGroupContent>
      <SidebarMenu>
        {group.items.map((item) => (
          <SidebarNavItem key={item.href} item={item} renderLink={renderLink} />
        ))}
      </SidebarMenu>
    </SidebarGroupContent>
  )
  if (!group.fold || isMobile)
    return (
      <SidebarGroup>
        {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
        {menu}
      </SidebarGroup>
    )
  return (
    <Collapsible open={open || state === "collapsed"} onOpenChange={setOpen} className="group/fold">
      <SidebarGroup className="py-0">
        <CollapsibleTrigger asChild>
          <SidebarMenuButton className="text-muted-foreground group-data-[collapsible=icon]:hidden">
            {group.label}
            <ChevronRightIcon className="ml-auto transition-transform group-data-[state=open]/fold:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>{menu}</CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  )
}

function SidebarNavItem({ item, renderLink }: { item: AppShellItem; renderLink: AppShellRenderLink }) {
  const { setOpenMobile } = useSidebar()
  const Icon = item.icon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isHighlighted(item)}
        tooltip={item.label}
        aria-current={ariaCurrent(item)}
        onClick={() => setOpenMobile(false)}
      >
        {renderLink(
          item,
          <>
            <Icon />
            <span>
              {item.label}
              <BadgeText item={item} />
            </span>
          </>
        )}
      </SidebarMenuButton>
      {item.badge != null && (
        <>
          <SidebarMenuBadge aria-hidden>{item.badge}</SidebarMenuBadge>
          {/* Icon mode hides the badge: a dot on the icon says there is one. */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-1 left-6 hidden size-2 rounded-full bg-primary group-data-[collapsible=icon]:block"
          />
        </>
      )}
    </SidebarMenuItem>
  )
}

const tabClass =
  "relative flex h-16 w-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 data-active:font-medium data-active:text-foreground [&_svg]:size-5"

function TabBar({
  tabs,
  renderLink,
  navLabel,
  moreLabel,
  moreActive,
}: {
  tabs: AppShellItem[]
  renderLink: AppShellRenderLink
  navLabel: string
  moreLabel?: string
  /** The page is one of the "More" sheet's, and no tab stands for it. */
  moreActive: boolean
}) {
  const { openMobile, setOpenMobile } = useSidebar()
  return (
    <nav
      data-slot="app-shell-tab-bar"
      aria-label={navLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-lg">
        {tabs.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Slot.Root
                className={tabClass}
                data-active={isHighlighted(item) || undefined}
                aria-current={ariaCurrent(item)}
              >
                {renderLink(
                  item,
                  <>
                    <Icon aria-hidden />
                    <span className="max-w-full truncate px-1">
                      {item.label}
                      <BadgeText item={item} />
                    </span>
                    {item.badge != null && (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-2 left-1/2 ml-1.5 flex items-center justify-center",
                          (typeof item.badge === "string" || typeof item.badge === "number") &&
                            "h-4 min-w-4 rounded-full bg-primary px-1 text-[10px] leading-none font-medium text-primary-foreground tabular-nums"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Slot.Root>
            </li>
          )
        })}
        {moreLabel && (
          <li className="min-w-0 flex-1">
            <button
              type="button"
              className={tabClass}
              data-active={moreActive || undefined}
              aria-current={moreActive || undefined}
              aria-haspopup="dialog"
              aria-expanded={openMobile}
              onClick={() => setOpenMobile(true)}
            >
              <MenuIcon aria-hidden />
              <span className="max-w-full truncate px-1">{moreLabel}</span>
            </button>
          </li>
        )}
      </ul>
    </nav>
  )
}

export { AppShell, type AppShellItem, type AppShellGroup, type AppShellRenderLink }
