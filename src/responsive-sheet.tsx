"use client"

import * as React from "react"
import { cn } from "cn"
import { Dialog as DialogPrimitive } from "radix-ui"
import { XIcon } from "lucide-react"

import { Button } from "./button.js"

/**
 * A bottom sheet on phones, a centred dialog (or a right side panel, `desktop="right"`) from `md`. Same parts as
 * `Sheet`: a `<Sheet>` + `<SheetContent side="bottom">` call site swaps in by renaming. One Radix dialog, switched by
 * CSS breakpoints, so there is no layout jump on load.
 */
function ResponsiveSheet({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="responsive-sheet" {...props} />
}

function ResponsiveSheetTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="responsive-sheet-trigger" {...props} />
}

function ResponsiveSheetClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="responsive-sheet-close" {...props} />
}

function ResponsiveSheetContent({
  className,
  children,
  desktop = "dialog",
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** From `md`: a centred dialog, or a panel on the right. */
  desktop?: "dialog" | "right"
  showCloseButton?: boolean
  /** The close button's name. */
  closeLabel?: string
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
      <DialogPrimitive.Content
        data-slot="responsive-sheet-content"
        data-desktop={desktop}
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg outline-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          // Phone: bottom sheet, clear of the home indicator.
          "max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[90svh] max-md:rounded-t-2xl max-md:border-t max-md:pb-[env(safe-area-inset-bottom)] max-md:duration-200 max-md:data-open:slide-in-from-bottom-10 max-md:data-closed:slide-out-to-bottom-10",
          // From md: centred dialog.
          "md:data-[desktop=dialog]:top-1/2 md:data-[desktop=dialog]:left-1/2 md:data-[desktop=dialog]:max-h-[90svh] md:data-[desktop=dialog]:w-full md:data-[desktop=dialog]:max-w-lg md:data-[desktop=dialog]:-translate-x-1/2 md:data-[desktop=dialog]:-translate-y-1/2 md:data-[desktop=dialog]:rounded-xl md:data-[desktop=dialog]:shadow-none md:data-[desktop=dialog]:ring-1 md:data-[desktop=dialog]:ring-foreground/10 md:data-[desktop=dialog]:duration-100 md:data-[desktop=dialog]:data-open:zoom-in-95 md:data-[desktop=dialog]:data-closed:zoom-out-95",
          // From md: right side panel.
          "md:data-[desktop=right]:inset-y-0 md:data-[desktop=right]:right-0 md:data-[desktop=right]:h-full md:data-[desktop=right]:w-full md:data-[desktop=right]:max-w-md md:data-[desktop=right]:border-l md:data-[desktop=right]:duration-200 md:data-[desktop=right]:data-open:slide-in-from-right-10 md:data-[desktop=right]:data-closed:slide-out-to-right-10",
          className
        )}
        {...props}
      >
        {/* The body scrolls, not the content, so the close button stays in view on a long sheet. */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">{children}</div>
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="responsive-sheet-close" asChild>
            <Button variant="ghost" className="absolute top-3 right-3 bg-popover" size="icon-sm" aria-label={closeLabel}>
              <XIcon />
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

function ResponsiveSheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="responsive-sheet-header" className={cn("flex flex-col gap-0.5 p-4 pr-12", className)} {...props} />
}

function ResponsiveSheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="responsive-sheet-footer"
      className={cn(
        "mt-auto flex flex-col gap-2 border-t bg-[color-mix(in_oklab,var(--muted)_50%,var(--popover))] p-4 md:flex-row md:justify-end",
        className
      )}
      {...props}
    />
  )
}

function ResponsiveSheetTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="responsive-sheet-title"
      className={cn("font-heading text-base font-medium wrap-anywhere text-foreground", className)}
      {...props}
    />
  )
}

function ResponsiveSheetDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="responsive-sheet-description"
      className={cn("text-sm wrap-anywhere text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  ResponsiveSheet,
  ResponsiveSheetTrigger,
  ResponsiveSheetClose,
  ResponsiveSheetContent,
  ResponsiveSheetHeader,
  ResponsiveSheetFooter,
  ResponsiveSheetTitle,
  ResponsiveSheetDescription,
}
