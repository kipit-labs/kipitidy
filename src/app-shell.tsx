"use client"

import * as React from "react"
import { cn } from "cn"
import { Slot } from "radix-ui"
import { MenuIcon } from "lucide-react"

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

type AppShellItem = {
  label: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  active?: boolean
  /** A count or a dot, next to the label in the sidebar and on the icon in the tab bar. */
  badge?: React.ReactNode
  /** `false`: only in the sidebar (and the phone's "More" panel), not in the tab bar. Keep 4 or 5 tabs on it. */
  tab?: boolean
}

type AppShellGroup = { label?: React.ReactNode; items: AppShellItem[] }

/** Renders one nav link with the app's router; spread nothing, the shell styles it through `Slot`. */
type AppShellRenderLink = (item: AppShellItem, children: React.ReactNode) => React.ReactElement

const defaultRenderLink: AppShellRenderLink = (item, children) => <a href={item.href}>{children}</a>

/**
 * The app frame: a `Sidebar` from `md`, a bottom tab bar below it, both from one `nav`. Items with `tab: false`, the
 * `header` and the `footer` are reached on phones through a "More" tab that opens the sidebar as a sheet. Below `md` a
 * spacer after the content keeps it clear of the tab bar; `--tab-bar-height` (theme.css, 0 from `md`) lets fixed bars
 * sit above it.
 */
function AppShell({
  nav,
  renderLink = defaultRenderLink,
  header,
  footer,
  moreLabel = "More",
  variant = "inset",
  className,
  children,
}: {
  nav: AppShellGroup[]
  /** E.g. `(item, children) => <NavLink to={item.href}>{children}</NavLink>`. Default: a plain `<a href>`. */
  renderLink?: AppShellRenderLink
  /** Brand, at the top of the sidebar. */
  header?: React.ReactNode
  /** Account menu and the like, at the bottom of the sidebar. */
  footer?: React.ReactNode
  moreLabel?: string
  variant?: React.ComponentProps<typeof Sidebar>["variant"]
  /** On the content (`SidebarInset`), e.g. its height and scrolling. */
  className?: string
  children?: React.ReactNode
}) {
  const items = nav.flatMap((group) => group.items)
  const tabs = items.filter((item) => item.tab !== false)
  const more = tabs.length < items.length || !!header || !!footer
  return (
    <SidebarProvider>
      <Sidebar variant={variant} mobileTitle={moreLabel}>
        {header && <SidebarHeader>{header}</SidebarHeader>}
        <SidebarContent>
          {nav.map((group, i) => (
            <SidebarGroup key={i}>
              {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarNavItem key={item.href} item={item} renderLink={renderLink} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        {footer && <SidebarFooter>{footer}</SidebarFooter>}
      </Sidebar>
      <SidebarInset className={className}>
        {children}
        <div aria-hidden className="h-(--tab-bar-height) shrink-0 md:hidden" />
      </SidebarInset>
      {(tabs.length > 0 || more) && (
        <TabBar tabs={tabs} renderLink={renderLink} moreLabel={more ? moreLabel : undefined} />
      )}
    </SidebarProvider>
  )
}

function SidebarNavItem({ item, renderLink }: { item: AppShellItem; renderLink: AppShellRenderLink }) {
  const { setOpenMobile } = useSidebar()
  const Icon = item.icon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={item.active}
        tooltip={item.label}
        aria-current={item.active ? "page" : undefined}
        onClick={() => setOpenMobile(false)}
      >
        {renderLink(
          item,
          <>
            <Icon />
            <span>{item.label}</span>
          </>
        )}
      </SidebarMenuButton>
      {item.badge != null && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
    </SidebarMenuItem>
  )
}

const tabClass =
  "relative flex h-16 w-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 data-active:font-medium data-active:text-foreground [&_svg]:size-5"

function TabBar({
  tabs,
  renderLink,
  moreLabel,
}: {
  tabs: AppShellItem[]
  renderLink: AppShellRenderLink
  moreLabel?: string
}) {
  const { openMobile, setOpenMobile } = useSidebar()
  return (
    <nav
      data-slot="app-shell-tab-bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-lg">
        {tabs.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Slot.Root
                className={tabClass}
                data-active={item.active || undefined}
                aria-current={item.active ? "page" : undefined}
              >
                {renderLink(
                  item,
                  <>
                    <Icon aria-hidden />
                    <span className="max-w-full truncate px-1">{item.label}</span>
                    {item.badge != null && (
                      <span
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
