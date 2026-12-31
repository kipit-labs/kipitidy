import * as React from "react"
import { ChevronsLeftIcon } from "lucide-react"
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
  const foldLabel = folded ? "Unfold menu" : "Fold menu"
  // Folding slides: the icons stay where they are, the texts stay mounted and fade while the menu's edge covers them.
  const text = cn("transition-opacity duration-200 motion-reduce:transition-none", folded && "opacity-0")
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
      <div className={cn("sticky top-4 shrink-0 self-start transition-[width] duration-200 ease-out motion-reduce:transition-none max-md:hidden", folded ? "w-9" : "w-40")}>
        <TabsList variant="line" aria-label={label} className="w-full items-stretch justify-start p-0">
          {groups.map((group, i) => (
            <div key={i} role="presentation" className={cn("flex flex-col", i > 0 && "mt-1.5 border-t pt-1.5 transition-[border-color] duration-200 motion-reduce:transition-none", i > 0 && !folded && "border-transparent")}>
              {group.title && (
                <p
                  aria-hidden={folded}
                  className={cn(
                    "overflow-hidden px-2.5 text-xs whitespace-nowrap text-muted-foreground transition-[height,opacity] duration-200 ease-out motion-reduce:transition-none",
                    folded ? "h-0 opacity-0" : "h-5"
                  )}
                >
                  {group.title}
                </p>
              )}
              {group.tabs.map(({ value: tab, label, icon: Icon }) => (
                <Tip key={tab} content={label} disabled={!folded} side="right">
                  {/* The tooltip's data-state replaces the tab's: the shown one is marked here. */}
                  <TabsTrigger
                    value={tab}
                    aria-label={label}
                    className={cn("h-8 flex-none gap-2.5 overflow-hidden px-[9px] after:hidden hover:bg-muted/60", tab === value && "bg-muted! text-foreground!")}
                  >
                    <Icon />
                    <span className={text}>{label}</span>
                  </TabsTrigger>
                </Tip>
              ))}
            </div>
          ))}
        </TabsList>
        {foldKey && (
          <Tip content={foldLabel} disabled={!folded} side="right">
            <Button
              variant="ghost"
              size="sm"
              onClick={fold}
              aria-label={foldLabel}
              className="mt-3 w-full justify-start overflow-hidden px-[9px] text-muted-foreground"
            >
              <ChevronsLeftIcon className={cn("transition-transform duration-200 motion-reduce:transition-none", folded && "rotate-180")} />
              <span className={text}>Fold menu</span>
            </Button>
          </Tip>
        )}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </Tabs>
  )
}

export { SideTabs, type SideTab, type SideTabsGroup }
