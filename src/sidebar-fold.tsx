"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js"
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js"
import { SidebarGroup, SidebarGroupContent, SidebarMenuButton, useSidebar } from "./sidebar.js"

/**
 * A sidebar group that folds under its label, for setup pages. `children` is its `SidebarMenu`. The icon rail shows it
 * unfolded, without the label; with an `icon`, it shows that one instead, which opens the group beside it.
 * `AppShell` has it as a group's `fold`.
 */
function SidebarFold({
  label,
  icon,
  active,
  children,
}: {
  label: React.ReactNode
  /** The group's icon, for the icon rail. */
  icon?: React.ReactNode
  /** The shown page is one of its own: it starts open, and opens on coming to one. */
  active: boolean
  children: React.ReactNode
}) {
  const { isMobile, state } = useSidebar()
  const [open, setOpen] = React.useState(active)
  // Coming to one of its pages by a link elsewhere shows where that page is.
  React.useEffect(() => {
    if (active) setOpen(true)
  }, [active])
  const [beside, setBeside] = React.useState(false)
  if (icon && !isMobile && state === "collapsed")
    return (
      <SidebarGroup data-slot="sidebar-fold" className="animate-in duration-200 fade-in-0 py-0">
        <Popover open={beside} onOpenChange={setBeside}>
          <PopoverTrigger asChild>
            {/* No tooltip while open: it would say the group's name over the group. */}
            <SidebarMenuButton isActive={active} tooltip={{ children: label, hidden: beside }}>
              {icon}
              <span className="sr-only">{label}</span>
            </SidebarMenuButton>
          </PopoverTrigger>
          <PopoverContent
            side="right"
            align="start"
            className="w-52 gap-0 p-1"
            onClick={(e) => (e.target as Element).closest("a") && setBeside(false)}
          >
            <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{label}</p>
            {children}
          </PopoverContent>
        </Popover>
      </SidebarGroup>
    )
  return (
    <Collapsible data-slot="sidebar-fold" open={open || (!isMobile && state === "collapsed")} onOpenChange={setOpen} className="group/fold">
      <SidebarGroup className="animate-in duration-200 fade-in-0 py-0">
        <CollapsibleTrigger asChild>
          <SidebarMenuButton className="text-muted-foreground group-data-[collapsible=icon]:hidden">
            {label}
            <ChevronRightIcon className="ml-auto transition-transform group-data-[state=open]/fold:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarGroupContent>{children}</SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  )
}

export { SidebarFold }
