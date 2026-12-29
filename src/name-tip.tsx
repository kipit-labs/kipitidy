"use client"

import * as React from "react"

import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.js"
import { Tipped, Undescribed } from "./tooltip-context.js"

// It opens on focus only when the keyboard moved it there: the focus a closed dialog or menu gives back to its button
// would open it too, and leave it open.
let moved = false
if (typeof document !== "undefined") {
  document.addEventListener("keydown", (e) => void (moved = /^(Tab|Arrow|Home$|End$)/.test(e.key)), true)
  document.addEventListener("pointerdown", () => void (moved = false), true)
}

// Button's and Toggle's own, not in index.ts: an app writes `Tip`.

/** A control's tooltip: its title, else its name. None inside a `Tip`, which says it already. */
function NameTip({ title, name, children }: { title?: string; name?: string; children: React.ReactElement }) {
  const tipped = React.useContext(Tipped)
  const content = title ?? name
  if (!content || tipped) return children
  return (
    <Tooltip>
      <TooltipTrigger
        asChild
        // Tells Radix not to open. The control's own onFocus has already run.
        onFocus={(e) => void (!moved && e.preventDefault())}
      >
        {content === name ? <Undescribed>{children}</Undescribed> : children}
      </TooltipTrigger>
      <TooltipContent>{content}</TooltipContent>
    </Tooltip>
  )
}

export { NameTip }
