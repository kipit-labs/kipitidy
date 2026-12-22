"use client"

import * as React from "react"
import { cn } from "cn"
import { SmartphoneIcon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "./button.js"
import { dismissInstall, install, useInstall } from "./use-install.js"

/**
 * The card goes with the button that had the focus: it moves to the page's first shown heading rather than drop to the
 * body. Focus the person moved elsewhere meanwhile stays.
 */
function leave(card: HTMLElement | null) {
  const at = document.activeElement
  if (at && at !== document.body && !card?.contains(at)) return
  const main = document.querySelector("main")
  const headings = [...(main?.querySelectorAll<HTMLElement>("h1, h2") ?? [])]
  const heading = headings.find((h) => !card?.contains(h) && h.getClientRects().length > 0) ?? main
  heading?.setAttribute("tabindex", "-1")
  heading?.focus({ preventScroll: true })
}

/**
 * Offers to install the app: the browser's prompt, or on iPhone and iPad how to add it by hand. Renders nothing once
 * installed or hidden, and where the browser can't install. Needs `listenForInstall()` in the app's entry file.
 */
function InstallCard({
  title,
  description,
  iosDescription,
  installLabel,
  failedLabel,
  dismissLabel,
  className,
}: {
  title: string
  /** With the browser's prompt: what installing brings. */
  description: string
  /** On iPhone and iPad: the steps, e.g. "In Safari, tap Share, then Add to Home Screen." */
  iosDescription: string
  installLabel: string
  /** Toasted when the browser's prompt fails to open. */
  failedLabel: string
  /** Names the button that hides the card on this device for good, e.g. "Hide". Without it the card can't be hidden. */
  dismissLabel?: string
  className?: string
}) {
  const how = useInstall()
  const card = React.useRef<HTMLElement>(null)
  const titleId = React.useId()
  if (how === "none") return null

  const onInstall = async () => {
    const el = card.current // gone from the ref once the card is
    try {
      if (await install()) leave(el)
    } catch {
      toast.error(failedLabel)
    }
  }
  return (
    <section
      ref={card}
      data-slot="install-card"
      aria-labelledby={titleId}
      className={cn("@container rounded-xl bg-card p-4 text-sm text-card-foreground ring-1 ring-foreground/10", className)}
    >
      <div className="flex items-start gap-2">
        <SmartphoneIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <h2 id={titleId} className="min-w-0 flex-1 font-medium">
          {title}
        </h2>
        {dismissLabel && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={dismissLabel}
            className="-mt-1 -mr-1"
            onClick={() => {
              dismissInstall()
              leave(card.current)
            }}
          >
            <XIcon />
          </Button>
        )}
      </div>
      <p className="mt-1 text-muted-foreground">{how === "ios" ? iosDescription : description}</p>
      {how === "prompt" && (
        <Button type="button" size="sm" className="mt-3 w-full @md:w-auto" onClick={() => void onInstall()}>
          {installLabel}
        </Button>
      )}
    </section>
  )
}

export { InstallCard }
