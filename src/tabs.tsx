import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Tabs as TabsPrimitive } from "radix-ui"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "flex gap-6 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

// Direction comes from the list itself: tabs can sit inside vertical ones (SideTabs), which group-data-*/tabs would match.
const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground data-horizontal:h-10 data-vertical:h-fit data-vertical:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  const ref = React.useRef<HTMLDivElement>(null)
  // A list that scrolls sideways (phones) keeps the active tab in view, on open and on each change.
  React.useEffect(() => {
    const list = ref.current
    if (!list) return
    const center = () => {
      const tab = list.querySelector<HTMLElement>("[data-state=active]")
      if (!tab) return
      const [l, a] = [list.getBoundingClientRect(), tab.getBoundingClientRect()]
      list.scrollLeft += a.left - l.left - (l.width - a.width) / 2
    }
    center()
    const observer = new MutationObserver(center)
    // childList: a tab that shows up later pushes the active one away.
    observer.observe(list, { subtree: true, childList: true, attributeFilter: ["data-state"] })
    // Tabs widen once the web font replaces the fallback: center again then.
    const resize = new ResizeObserver(center)
    for (const tab of list.children) resize.observe(tab)
    return () => (observer.disconnect(), resize.disconnect())
  }, [])
  return (
    <TabsPrimitive.List
      ref={ref}
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  onMouseDown,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-tab={props.value}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        if (event.defaultPrevented || props.disabled || event.button !== 0 || event.ctrlKey) return
        // Radix focuses the trigger from script on mousedown, which Chrome shows as keyboard focus (a ring on click).
        // Focus it ourselves without the ring; focusing selects the tab (automatic activation) and skips Radix's handler.
        event.preventDefault()
        event.currentTarget.focus({ focusVisible: false } as FocusOptions)
      }}
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs-list:w-full group-data-vertical/tabs-list:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs-list:after:inset-x-0 group-data-horizontal/tabs-list:after:bottom-[-5px] group-data-horizontal/tabs-list:after:h-0.5 group-data-vertical/tabs-list:after:inset-y-0 group-data-vertical/tabs-list:after:-right-1 group-data-vertical/tabs-list:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
