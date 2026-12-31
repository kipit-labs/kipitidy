import * as React from "react"
import { cn } from "cn"

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "./select.js"
import { Tabs, TabsList, TabsTrigger } from "./tabs.js"

type SideTab = { value: string; label: string; icon: React.ComponentType<{ className?: string }> }
type SideTabsGroup = { title?: string; tabs: SideTab[] }

/**
 * The pages of one thing (its settings, say), in a menu at the content's side; below `md`, a picker above it. The
 * children are a `TabsContent` for each tab. Give `onValueChange` to the router when each page has its address.
 */
function SideTabs({
  groups,
  label,
  value,
  onValueChange,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Tabs>, "orientation" | "defaultValue" | "value" | "onValueChange"> & {
  groups: SideTabsGroup[]
  /** What the menu and the picker are called for screen readers. */
  label: string
  value: string
  onValueChange: (value: string) => void
}) {
  return (
    <Tabs
      data-slot="side-tabs"
      orientation="vertical"
      value={value}
      onValueChange={onValueChange}
      className={cn("max-md:flex-col", className)}
      {...props}
    >
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger aria-label={label} className="w-full md:hidden">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {groups.map((group, i) => (
            <SelectGroup key={i}>
              {group.title && <SelectLabel>{group.title}</SelectLabel>}
              {group.tabs.map(({ value, label, icon: Icon }) => (
                <SelectItem key={value} value={value}>
                  <Icon />
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      <TabsList variant="line" aria-label={label} className="sticky top-4 w-40 shrink-0 items-stretch justify-start self-start p-0 max-md:hidden">
        {groups.map((group, i) => (
          <div key={i} role="presentation" className={cn("flex flex-col", i > 0 && "mt-3")}>
            {group.title && <p className="px-2.5 pb-1 text-xs text-muted-foreground">{group.title}</p>}
            {group.tabs.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="h-8 flex-none gap-2.5 px-2.5 after:hidden hover:bg-muted/60 data-active:bg-muted!">
                <Icon />
                {label}
              </TabsTrigger>
            ))}
          </div>
        ))}
      </TabsList>
      <div className="min-w-0 flex-1">{children}</div>
    </Tabs>
  )
}

export { SideTabs, type SideTab, type SideTabsGroup }
