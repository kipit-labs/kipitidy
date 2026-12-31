"use client"

import * as React from "react"
import { GripVerticalIcon, SquareSplitHorizontalIcon, SquareSplitVerticalIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "./button.js"
import {
  closePane,
  insertPane,
  mapPanes,
  movePane,
  nextPaneId,
  paneBeside,
  paneList,
  placePanes,
  resizeSplit,
  swapPanes,
  type PaneLayout,
  type PaneRect,
  type PaneSide,
} from "./pane-layout.js"
import { useIsMobile } from "./use-mobile.js"

/** The buttons' names and what screen readers hear, in the app's language. */
type PanesMessages = {
  move: (name: string) => string
  openBeside: string
  openBelow: string
  close: (name: string) => string
  resize: string
  moved: (name: string) => string
}

const english: PanesMessages = {
  move: (name) => `Move ${name}`,
  openBeside: "Open another beside",
  openBelow: "Open another below",
  close: (name) => `Close ${name}`,
  resize: "Resize",
  moved: (name) => `${name} moved.`,
}

type Pane<T> = { id: number; value: T; setValue: (value: T) => void }
/** Where a dragged pane would go: a side of another pane or of the whole area (null), or another pane's place. */
type Drop = { target: number | null; side: PaneSide | "swap" }

const GAP = 8
const STACKED_REM = 20
/** How close to the whole area's edge a pane is dropped along all of it. */
const EDGE = 20
const arrows: Record<string, PaneSide> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "top", ArrowDown: "bottom" }

/** A share of the area as CSS, with the gap between two panes taken from both. */
function css(r: PaneRect): React.CSSProperties {
  const axis = (from: number, size: number) => {
    const [before, after] = [from > 1e-6 ? GAP / 2 : 0, from + size < 1 - 1e-6 ? GAP / 2 : 0]
    return [`calc(${from * 100}% + ${before}px)`, `calc(${size * 100}% - ${before + after}px)`] as const
  }
  const [left, width] = axis(r.x, r.width)
  const [top, height] = axis(r.y, r.height)
  return { left, top, width, height }
}

const half = (r: PaneRect, side: Drop["side"]): PaneRect => ({
  x: side === "right" ? r.x + r.width / 2 : r.x,
  y: side === "bottom" ? r.y + r.height / 2 : r.y,
  width: side === "left" || side === "right" ? r.width / 2 : r.width,
  height: side === "top" || side === "bottom" ? r.height / 2 : r.height,
})

/**
 * Panes the user arranges: open another beside or below, drag one by its header elsewhere, drag the line between two to
 * resize, close (the last one stays). `children` draws a pane's content, which keeps its state wherever the pane goes.
 * The area takes the height `className` gives it; a phone stacks the panes and lets the page scroll.
 * From the keyboard: arrows on a pane's handle move it, on a line resize.
 */
function Panes<T>({
  layout,
  onLayoutChange,
  paneLabel,
  newValue,
  title,
  children,
  minSize = 160,
  messages,
  className,
}: {
  /** From `usePaneLayout`, or any state. */
  layout: PaneLayout<T>
  onLayoutChange: (layout: PaneLayout<T>) => void
  /** A pane's name, for its buttons and screen readers. */
  paneLabel: (value: T) => string
  /** What a pane opened from another one shows. */
  newValue: (from: T) => T
  /** The header's content, `paneLabel` by default: a menu to choose what the pane shows, a count… */
  title?: (pane: Pane<T>) => React.ReactNode
  children: (pane: Pane<T>) => React.ReactNode
  /** The least a pane is resized to, in pixels. */
  minSize?: number
  messages?: Partial<PanesMessages>
  className?: string
}) {
  const say = { ...english, ...messages }
  const stacked = useIsMobile()
  const area = React.useRef<HTMLDivElement>(null)
  // While a line is dragged: saved once released.
  const [resizing, setResizing] = React.useState<PaneLayout<T> | null>(null)
  const shown = resizing ?? layout
  const panes = paneList(shown)
  const { panes: places, splits } = placePanes(shown)
  // Kept while a pane or a line is dragged: drawing every content at each step makes the pointer run ahead.
  const contents = React.useMemo(
    () =>
      new Map(
        paneList(layout).map((p) => {
          const pane = { ...p, setValue: (value: T) => onLayoutChange(mapPanes(layout, (q) => (q.id === p.id ? { ...q, value } : q))!) }
          return [p.id, { title: title?.(pane), content: children(pane) }]
        })
      ),
    [layout, onLayoutChange, title, children]
  )
  const [drag, setDrag] = React.useState<{ id: number; x: number; y: number; drop: Drop | null } | null>(null)
  const pressed = React.useRef<{ id: number; x: number; y: number } | null>(null)
  const [status, setStatus] = React.useState("")
  // Only a pane opened by the user fades in.
  const [opened, setOpened] = React.useState<number | null>(null)
  const focusNext = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (focusNext.current === null) return
    area.current?.querySelector<HTMLElement>(`[data-pane="${focusNext.current}"]`)?.focus({ preventScroll: !stacked })
    focusNext.current = null
  }, [layout, stacked])

  const dragging = drag !== null
  React.useEffect(() => {
    if (!dragging) return
    const cancel = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      e.preventDefault()
      e.stopPropagation()
      pressed.current = null
      setDrag(null)
    }
    window.addEventListener("keydown", cancel, true)
    return () => window.removeEventListener("keydown", cancel, true)
  }, [dragging])

  const open = (from: { id: number; value: T }, side: PaneSide) => {
    const id = nextPaneId(layout)
    setOpened(id)
    focusNext.current = id
    onLayoutChange(insertPane(layout, from.id, side, { id, value: newValue(from.value) }))
  }
  const close = (id: number) => {
    const at = panes.findIndex((p) => p.id === id)
    focusNext.current = (panes[at + 1] ?? panes[at - 1])!.id
    onLayoutChange(closePane(layout, id))
  }
  const put = (id: number, { target, side }: Drop) => {
    onLayoutChange(side === "swap" ? swapPanes(layout, id, target!) : movePane(layout, id, target, side))
    setStatus(say.moved(paneLabel(panes.find((p) => p.id === id)!.value)))
  }
  const step = (id: number, side: PaneSide) => {
    if (stacked) {
      const at = panes.findIndex((p) => p.id === id)
      const other = side === "top" ? panes[at - 1] : side === "bottom" ? panes[at + 1] : undefined
      if (other) put(id, { target: other.id, side: "swap" })
      return
    }
    const other = paneBeside(places, id, side)
    const r = places.get(id)!
    // Already at that edge: along all of it.
    if (other !== undefined) put(id, { target: other, side: "swap" })
    else if ((side === "left" || side === "right" ? r.height : r.width) < 1 - 1e-6) put(id, { target: null, side })
  }

  const dropAt = (id: number, x: number, y: number): Drop | null => {
    const all = area.current!.getBoundingClientRect()
    if (x < all.left || x > all.right || y < all.top || y > all.bottom) return null
    if (!stacked) {
      const edges: [PaneSide, number][] = [["left", x - all.left], ["right", all.right - x], ["top", y - all.top], ["bottom", all.bottom - y]]
      const [side, away] = edges.sort((a, b) => a[1] - b[1])[0]!
      if (away < EDGE) return { target: null, side }
    }
    for (const el of area.current!.querySelectorAll<HTMLElement>("[data-pane]")) {
      const r = el.getBoundingClientRect()
      const target = Number(el.dataset.pane)
      if (target === id || x < r.left || x > r.right || y < r.top || y > r.bottom) continue
      const [dx, dy] = [(x - r.left) / r.width - 0.5, (y - r.top) / r.height - 0.5]
      if (stacked) return { target, side: dy < 0 ? "top" : "bottom" }
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 0.2) return { target, side: "swap" }
      return { target, side: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "top" : "bottom" }
    }
    return null
  }

  const move = (e: React.PointerEvent, id: number) => {
    const from = pressed.current
    if (!from || from.id !== id) return
    if (!drag && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 5) return
    setDrag({ id, x: e.clientX, y: e.clientY, drop: dropAt(id, e.clientX, e.clientY) })
  }
  const release = () => {
    if (drag?.drop) put(drag.id, drag.drop)
    pressed.current = null
    setDrag(null)
  }
  const cancel = () => {
    pressed.current = null
    setDrag(null)
  }

  const stackedCss = (i: number, side: Drop["side"] = "swap"): React.CSSProperties => ({
    left: 0,
    width: "100%",
    top: `calc(${i} * (${STACKED_REM}rem + ${GAP}px)${side === "bottom" ? ` + ${STACKED_REM / 2}rem` : ""})`,
    height: side === "swap" ? `${STACKED_REM}rem` : `${STACKED_REM / 2}rem`,
  })
  const place = (id: number) => (stacked ? stackedCss(panes.findIndex((p) => p.id === id)) : css(places.get(id)!))
  const drop = drag?.drop
  const dropCss =
    drop && (stacked ? stackedCss(panes.findIndex((p) => p.id === drop.target), drop.side) : css(half(drop.target === null ? { x: 0, y: 0, width: 1, height: 1 } : places.get(drop.target)!, drop.side)))
  const glide = !resizing && "transition-[left,top,width,height,opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

  return (
    <div
      ref={area}
      data-slot="panes"
      className={cn("relative isolate w-full", (resizing || drag) && "select-none", className)}
      style={stacked ? { height: `calc(${panes.length} * (${STACKED_REM}rem + ${GAP}px) - ${GAP}px)` } : undefined}
    >
      {/* Always in the order they were opened: moved in the page, a pane would lose its scroll and jump instead of gliding. */}
      {[...panes].sort((a, b) => a.id - b.id).map((p) => {
        const name = paneLabel(p.value)
        return (
          <section
            key={p.id}
            data-slot="pane"
            data-pane={p.id}
            aria-label={name}
            tabIndex={-1}
            style={place(p.id)}
            className={cn(
              "absolute flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg bg-card text-card-foreground ring-1 ring-foreground/10 outline-none focus-visible:ring-2 focus-visible:ring-ring",
              glide,
              opened === p.id && "animate-in duration-300 fade-in-0 zoom-in-95 motion-reduce:animate-none",
              drag?.id === p.id && "scale-[0.98] opacity-40"
            )}
          >
            <header
              className={cn("flex h-9 shrink-0 items-center gap-1 border-b px-1 select-none", panes.length > 1 && "cursor-grab active:cursor-grabbing")}
              onPointerDown={(e) => {
                const on = e.target as Element
                const grip = !!on.closest("[data-pane-grip]")
                // A finger scrolls the page from the rest of the header.
                if (panes.length < 2 || e.button !== 0 || !e.currentTarget.contains(on) || (!grip && (e.pointerType === "touch" || on.closest("button, a, input, select, [role=button]")))) return
                // From the press on: a quick first move already leaves the header.
                e.currentTarget.setPointerCapture(e.pointerId)
                pressed.current = { id: p.id, x: e.clientX, y: e.clientY }
              }}
              onPointerMove={(e) => move(e, p.id)}
              onPointerUp={release}
              onPointerCancel={cancel}
            >
              {panes.length > 1 && (
                <button
                  type="button"
                  data-pane-grip=""
                  aria-label={say.move(name)}
                  className="flex h-7 w-5 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground/60 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing pointer-coarse:w-8"
                  onKeyDown={(e) => {
                    const side = arrows[e.key]
                    if (!side) return
                    e.preventDefault()
                    step(p.id, side)
                  }}
                >
                  <GripVerticalIcon className="size-3.5" />
                </button>
              )}
              <div className="flex min-w-0 flex-1 items-center gap-1.5">{title ? contents.get(p.id)!.title : <span className="truncate px-1 text-sm font-medium">{name}</span>}</div>
              <div className="flex shrink-0 text-muted-foreground">
                {!stacked && (
                  <Button variant="ghost" size="icon-sm" title={say.openBeside} onClick={() => open(p, "right")}>
                    <SquareSplitHorizontalIcon />
                  </Button>
                )}
                <Button variant="ghost" size="icon-sm" title={say.openBelow} onClick={() => open(p, "bottom")}>
                  <SquareSplitVerticalIcon />
                </Button>
                {panes.length > 1 && (
                  <Button variant="ghost" size="icon-sm" title={say.close(name)} onClick={() => close(p.id)}>
                    <XIcon />
                  </Button>
                )}
              </div>
            </header>
            <div className="flex min-h-0 flex-1 flex-col">{contents.get(p.id)!.content}</div>
          </section>
        )
      })}
      {!stacked &&
        splits.map(({ path, row, ratio, area: r }) => {
          const resize = (to: number) => {
            const box = area.current!.getBoundingClientRect()
            const least = Math.min(0.5, minSize / (row ? r.width * box.width : r.height * box.height))
            return resizeSplit(layout, path, Math.min(1 - least, Math.max(least, to)))
          }
          const at = row ? r.x + r.width * ratio : r.y + r.height * ratio
          return (
            <div
              key={path}
              role="separator"
              tabIndex={0}
              aria-label={say.resize}
              aria-orientation={row ? "vertical" : "horizontal"}
              aria-valuenow={Math.round(ratio * 100)}
              className={cn("group/line absolute z-10 flex touch-none items-center justify-center outline-none", row ? "cursor-col-resize" : "cursor-row-resize", glide)}
              style={
                row
                  ? { left: `calc(${at * 100}% - ${GAP / 2}px)`, width: GAP, top: `${r.y * 100}%`, height: `${r.height * 100}%` }
                  : { top: `calc(${at * 100}% - ${GAP / 2}px)`, height: GAP, left: `${r.x * 100}%`, width: `${r.width * 100}%` }
              }
              onPointerDown={(e) => {
                if (e.button !== 0) return
                e.currentTarget.setPointerCapture(e.pointerId)
                setResizing(layout)
              }}
              onPointerMove={(e) => {
                if (!resizing) return
                const box = area.current!.getBoundingClientRect()
                setResizing(resize(row ? ((e.clientX - box.left) / box.width - r.x) / r.width : ((e.clientY - box.top) / box.height - r.y) / r.height))
              }}
              onPointerUp={() => {
                if (resizing) onLayoutChange(resizing)
                setResizing(null)
              }}
              onPointerCancel={() => setResizing(null)}
              onKeyDown={(e) => {
                const by = { [row ? "ArrowLeft" : "ArrowUp"]: -0.02, [row ? "ArrowRight" : "ArrowDown"]: 0.02 }[e.key]
                if (!by) return
                e.preventDefault()
                onLayoutChange(resize(ratio + by))
              }}
            >
              <span
                className={cn(
                  "rounded-full bg-border transition-[width,height,background-color] duration-100 group-hover/line:bg-ring group-focus-visible/line:bg-ring group-active/line:bg-ring motion-reduce:transition-none",
                  row ? "h-8 w-0.75 group-hover/line:h-14 group-active/line:h-14" : "h-0.75 w-8 group-hover/line:w-14 group-active/line:w-14"
                )}
              />
            </div>
          )
        })}
      {dropCss && (
        <div
          data-slot="pane-drop"
          style={dropCss}
          className="pointer-events-none absolute z-20 animate-in rounded-lg bg-primary/10 ring-2 ring-primary/60 transition-[left,top,width,height] duration-200 ease-out ring-inset fade-in-0 motion-reduce:animate-none motion-reduce:transition-none"
        />
      )}
      {drag && (
        <div style={{ left: drag.x + 12, top: drag.y + 12 }} className="pointer-events-none fixed z-50 max-w-60 truncate rounded-md bg-popover px-2 py-1 text-sm font-medium text-popover-foreground shadow-md ring-1 ring-foreground/10">
          {paneLabel(panes.find((p) => p.id === drag.id)!.value)}
        </div>
      )}
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  )
}

export { Panes, type Pane, type PanesMessages }
