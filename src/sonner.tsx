"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

import { useIsMobile } from "./use-mobile.js"

/**
 * Top-center, at the bottom on a phone, where the header's actions would be under it, above `AppShell`'s tab bar. An
 * app with another bottom bar lifts it above that bar: `mobileOffset={{ bottom: "calc(<bar height> + 16px)" }}`.
 * `position` and `mobilePosition` move it, on wider screens and on a phone.
 */
const Toaster = ({
  position = "top-center",
  mobilePosition = "bottom-center",
  ...props
}: ToasterProps & { mobilePosition?: ToasterProps["position"] }) => {
  const { theme = "system" } = useTheme()
  const phone = useIsMobile()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position={phone ? mobilePosition : position}
      mobileOffset={{ bottom: "calc(max(var(--tab-bar-height, 0px), env(safe-area-inset-bottom)) + 16px)" }}
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
