"use client"

import * as React from "react"
import { cn } from "cn"
import { Tooltip as TooltipPrimitive } from "radix-ui"
import { flushSync } from "react-dom"

import { Provided, Tipped, Undescribed } from "./tooltip-context.js"

// Tooltips only explain: they wait for a deliberate hover, close as soon as
// the pointer leaves the trigger, and let clicks through to what they cover.
function TooltipProvider({
  delayDuration = 500,
  disableHoverableContent = true,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <Provided.Provider value>
      <TooltipPrimitive.Provider
        data-slot="tooltip-provider"
        delayDuration={delayDuration}
        disableHoverableContent={disableHoverableContent}
        {...props}
      />
    </Provided.Provider>
  )
}

function Tooltip({
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const provided = React.useContext(Provided)
  const [own, setOwn] = React.useState(defaultOpen)
  const open = controlled ?? own
  const change = (next: boolean) => {
    setOwn(next)
    onOpenChange?.(next)
  }
  const latest = React.useRef(change)
  React.useEffect(() => void (latest.current = change))

  // Radix gives Escape to what opened last, so a tooltip would take it from the dialog or menu it is in. It leaves
  // first (window hears the key before the document, where Radix listens), then Radix is told to look again at what is
  // on top, by its own event: one Escape closes both.
  React.useEffect(() => {
    if (!open) return
    const leave = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      flushSync(() => latest.current(false))
      flushSync(() => void document.dispatchEvent(new CustomEvent("dismissableLayer.update")))
    }
    window.addEventListener("keydown", leave, true)
    return () => window.removeEventListener("keydown", leave, true)
  }, [open])

  const tooltip = <TooltipPrimitive.Root data-slot="tooltip" open={open} onOpenChange={change} {...props} />
  // Without a provider above, it brings its own: a button that shows its name works anywhere.
  return provided ? tooltip : <TooltipProvider>{tooltip}</TooltipProvider>
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return (
    <Tipped.Provider value>
      <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
    </Tipped.Provider>
  )
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        // No closing animation: until it ends, the tooltip would still take Escape from what is under it.
        className={cn(
          "pointer-events-none z-50 inline-flex w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

/**
 * Wraps one element in a tooltip, in place of a native title. No content, no tooltip. When the tooltip comes and goes,
 * use `disabled`: the element stays mounted, so it keeps its focus and its transitions.
 */
function Tip({
  content,
  children,
  side,
  disabled,
}: {
  content?: React.ReactNode
  children: React.ReactElement
  side?: React.ComponentProps<typeof TooltipPrimitive.Content>["side"]
  disabled?: boolean
}) {
  if (!content) return children
  const named = content === (children.props as { "aria-label"?: string })["aria-label"]
  return (
    <Tooltip>
      <TooltipTrigger asChild>{named ? <Undescribed>{children}</Undescribed> : children}</TooltipTrigger>
      {!disabled && <TooltipContent side={side}>{content}</TooltipContent>}
    </Tooltip>
  )
}

export { Tip, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
