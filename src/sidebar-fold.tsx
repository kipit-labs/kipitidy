"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js"
import { SidebarGroup, SidebarGroupContent, SidebarMenuButton, useSidebar } from "./sidebar.js"

/**
 * A sidebar group that folds under its label, for setup pages. `children` is its `SidebarMenu`. The icon rail shows it
 * unfolded, without the label. `AppShell` has it as a group's `fold`.
 */
function SidebarFold({
  label,
  active,
  children,
}: {
  label: React.ReactNode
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
  return (
    <Collapsible data-slot="sidebar-fold" open={open || (!isMobile && state === "collapsed")} onOpenChange={setOpen} className="group/fold">
      <SidebarGroup className="py-0">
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
