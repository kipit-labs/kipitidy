import * as React from "react"
import { LayoutGridIcon, ListIcon } from "lucide-react"

import { Segmented, SegmentedItem } from "./segmented.js"
import { Tip } from "./tooltip.js"

type FileView = "grid" | "list"

const english = { view: "View", grid: "Grid", list: "List" }

/** Picks between a `FileGrid` and the app's own table or list. */
function FileViewSwitch({
  view,
  onViewChange,
  size,
  labels,
  className,
}: {
  view: FileView
  onViewChange: (view: FileView) => void
  size?: "default" | "sm" | "lg"
  /** The choice's accessible name (`view`) and its two options, in the app's language. */
  labels?: Partial<typeof english>
  className?: string
}) {
  const words = { ...english, ...labels }
  return (
    <Segmented value={view} onValueChange={(v) => onViewChange(v as FileView)} size={size} aria-label={words.view} className={className}>
      <Tip content={words.grid}>
        <SegmentedItem value="grid" aria-label={words.grid}>
          <LayoutGridIcon />
        </SegmentedItem>
      </Tip>
      <Tip content={words.list}>
        <SegmentedItem value="list" aria-label={words.list}>
          <ListIcon />
        </SegmentedItem>
      </Tip>
    </Segmented>
  )
}

/** The view last picked on this device, kept under `key` (e.g. `"kipitdocs.view"`), else `initial`. */
function useFileView(key: string, initial: FileView) {
  const [view, setView] = React.useState<FileView>(() => {
    try {
      const kept = localStorage.getItem(key)
      if (kept === "grid" || kept === "list") return kept
    } catch {
      // Storage blocked: the app's default each visit.
    }
    return initial
  })
  const pick = (next: FileView) => {
    setView(next)
    try {
      localStorage.setItem(key, next)
    } catch {
      // Storage blocked: kept until the page reloads.
    }
  }
  return [view, pick] as const
}

export { FileViewSwitch, useFileView, type FileView }
