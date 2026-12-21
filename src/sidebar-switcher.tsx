"use client"

import * as React from "react"
import { ChevronsUpDownIcon } from "lucide-react"

import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu.js"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "./sidebar.js"

/**
 * What the app is in (organization, workspace, space) and the menu to the others: a bordered button under the
 * `SidebarBrand`. `children` are the menu's `DropdownMenuItem`s. Icon mode keeps the icon, with the name in a tooltip.
 */
function SidebarSwitcher({
  icon: Icon,
  name,
  label,
  onOpenChange,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  /** The current one's name. */
  name: string
  /** The button's accessible name, e.g. "Space: Home. Switch space". */
  label: string
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu onOpenChange={onOpenChange}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton data-slot="sidebar-switcher" variant="outline" tooltip={name} aria-label={label}>
              <Icon />
              <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
              <ChevronsUpDownIcon className="text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
            {children}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export { SidebarSwitcher }
