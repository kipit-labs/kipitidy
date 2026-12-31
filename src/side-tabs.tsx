import * as React from "react"
import { ChevronsLeftIcon, ChevronsRightIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "./button.js"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "./select.js"
import { Tabs, TabsList, TabsTrigger } from "./tabs.js"
import { Tip } from "./tooltip.js"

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
  foldKey,
  startFolded = false,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Tabs>, "orientation" | "defaultValue" | "value" | "onValueChange"> & {
  groups: SideTabsGroup[]
  /** What the menu and the picker are called for screen readers. */
  label: string
  value: string
  onValueChange: (value: string) => void
  /** Lets the menu fold to its icons, for content that needs the room; the choice is kept in localStorage under this key. */
  foldKey?: string
  /** Folded until the user says otherwise, where there is little room. */
  startFolded?: boolean
}) {
  const [folded, setFolded] = React.useState(() => {
    const kept = foldKey && typeof localStorage !== "undefined" && localStorage.getItem(foldKey)
    return !!foldKey && (kept ? kept === "folded" : startFolded)
  })
  const fold = () => {
    if (foldKey) localStorage.setItem(foldKey, folded ? "unfolded" : "folded")
    setFolded(!folded)
  }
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
      <div className={cn("sticky top-4 shrink-0 self-start max-md:hidden", folded ? "w-9" : "w-40")}>
        <TabsList variant="line" aria-label={label} className="w-full items-stretch justify-start p-0">
          {groups.map((group, i) => (
            <div key={i} role="presentation" className={cn("flex flex-col", i > 0 && (folded ? "mt-1.5 border-t pt-1.5" : "mt-3"))}>
              {group.title && !folded && <p className="px-2.5 pb-1 text-xs text-muted-foreground">{group.title}</p>}
              {group.tabs.map(({ value: tab, label, icon: Icon }) => (
                <Tip key={tab} content={folded ? label : undefined} side="right">
                  {/* The tooltip's data-state replaces the tab's: the shown one is marked here. */}
                  <TabsTrigger
                    value={tab}
                    aria-label={label}
                    className={cn("h-8 flex-none gap-2.5 px-2.5 after:hidden hover:bg-muted/60", folded && "group-data-vertical/tabs-list:justify-center px-0", tab === value && "bg-muted! text-foreground!")}
                  >
                    <Icon />
                    {!folded && label}
                  </TabsTrigger>
                </Tip>
              ))}
            </div>
          ))}
        </TabsList>
        {foldKey && (
          <Tip content={folded ? "Unfold menu" : undefined} side="right">
            <Button
              variant="ghost"
              size="sm"
              onClick={fold}
              aria-label={folded ? "Unfold menu" : undefined}
              className={cn("mt-3 text-muted-foreground", folded ? "w-9 px-0" : "w-full justify-start px-2.5")}
            >
              {folded ? <ChevronsRightIcon /> : <ChevronsLeftIcon />}
              {!folded && "Fold menu"}
            </Button>
          </Tip>
        )}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </Tabs>
  )
}

export { SideTabs, type SideTab, type SideTabsGroup }
