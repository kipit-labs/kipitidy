"use client"

import * as React from "react"
import { ChevronsUpDownIcon } from "lucide-react"

import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu.js"
import { PersonAvatar, type Person } from "./person-avatar.js"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "./sidebar.js"

/**
 * Who is signed in and their menu (account, sign out): a bordered button at the bottom of the sidebar (`AppShell`'s
 * `footer`), the look of `SidebarSwitcher`. `children` are the menu's `DropdownMenuItem`s. Icon mode keeps the avatar.
 */
function SidebarUser({
  person,
  src,
  detail,
  label,
  children,
}: {
  person: Person & { name: string }
  /** Their picture, if they have one. */
  src?: string
  /** Under the name, e.g. their email. */
  detail?: string
  /** The button's accessible name, e.g. "Jane, account menu". */
  label: string
  children: React.ReactNode
}) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton data-slot="sidebar-user" variant="outline" size="lg" tooltip={person.name} aria-label={label}>
              <PersonAvatar person={person} src={src} className="size-8" />
              <span className="min-w-0 flex-1 animate-in duration-200 fade-in-0 leading-tight group-data-[collapsible=icon]:hidden">
                <span className="block truncate font-medium">{person.name}</span>
                {detail && <span className="block truncate text-xs text-muted-foreground">{detail}</span>}
              </span>
              <ChevronsUpDownIcon className="animate-in duration-200 fade-in-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
            {children}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export { SidebarUser }
