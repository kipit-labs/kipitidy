import * as React from "react"

/** How panes share an area: one pane, or two parts side by side (`row`) or one over the other (`column`), each a layout. Plain JSON. */
type PaneLayout<T> = PaneLeaf<T> | PaneSplit<T>
type PaneLeaf<T> = { id: number; value: T }
type PaneSplit<T> = { split: "row" | "column"; /** The first part's share, 0 to 1. */ ratio: number; first: PaneLayout<T>; second: PaneLayout<T> }
type PaneSide = "left" | "right" | "top" | "bottom"

/** Shares of the whole area, 0 to 1. */
type PaneRect = { x: number; y: number; width: number; height: number }

const isSplit = <T>(layout: PaneLayout<T>): layout is PaneSplit<T> => "split" in layout

/** The panes, in reading order. */
const paneList = <T>(layout: PaneLayout<T>): PaneLeaf<T>[] => (isSplit(layout) ? [...paneList(layout.first), ...paneList(layout.second)] : [layout])

/** Panes of equal width side by side, one per value; at least one. */
function paneColumns<T>(values: [T, ...T[]] | T[], firstId = 1): PaneLayout<T> {
  const pane = { id: firstId, value: values[0]! }
  return values.length < 2 ? pane : { split: "row", ratio: 1 / values.length, first: pane, second: paneColumns(values.slice(1), firstId + 1) }
}

const nextPaneId = <T>(layout: PaneLayout<T>) => Math.max(...paneList(layout).map((p) => p.id)) + 1

/** Every pane passed through `change`: itself, another layout in its place, or null to close it. Null once none is left. */
function mapPanes<T, U>(layout: PaneLayout<T>, change: (pane: PaneLeaf<T>) => PaneLayout<U> | null): PaneLayout<U> | null {
  if (!isSplit(layout)) return change(layout)
  const [first, second] = [mapPanes(layout.first, change), mapPanes(layout.second, change)]
  return first && second ? { ...layout, first, second } : (first ?? second)
}

function beside<T>(at: PaneLayout<T>, side: PaneSide, added: PaneLayout<T>): PaneLayout<T> {
  const before = side === "left" || side === "top"
  return { split: side === "left" || side === "right" ? "row" : "column", ratio: 0.5, first: before ? added : at, second: before ? at : added }
}

/** `pane` put at a side of another one, or of the whole area (`target` null). */
const insertPane = <T>(layout: PaneLayout<T>, target: number | null, side: PaneSide, pane: PaneLeaf<T>): PaneLayout<T> =>
  target === null ? beside(layout, side, pane) : mapPanes(layout, (p) => (p.id === target ? beside(p, side, pane) : p))!

/** Without a pane, whose room goes to its neighbours. The last one stays. */
const closePane = <T>(layout: PaneLayout<T>, id: number): PaneLayout<T> => mapPanes(layout, (p) => (p.id === id ? null : p)) ?? layout

/** A pane taken to a side of another one, or of the whole area (`target` null). */
function movePane<T>(layout: PaneLayout<T>, id: number, target: number | null, side: PaneSide): PaneLayout<T> {
  const pane = paneList(layout).find((p) => p.id === id)
  const rest = mapPanes(layout, (p) => (p.id === id ? null : p))
  return !pane || !rest || target === id ? layout : insertPane(rest, target, side, pane)
}

function swapPanes<T>(layout: PaneLayout<T>, a: number, b: number): PaneLayout<T> {
  const panes = paneList(layout)
  const [A, B] = [panes.find((p) => p.id === a), panes.find((p) => p.id === b)]
  return A && B ? mapPanes(layout, (p) => (p.id === a ? B : p.id === b ? A : p))! : layout
}

/** Where a split is: `a` its first part, `b` its second, from the whole layout down ("" is the outermost). */
function resizeSplit<T>(layout: PaneLayout<T>, path: string, ratio: number): PaneLayout<T> {
  if (!isSplit(layout)) return layout
  if (!path) return { ...layout, ratio }
  const part = path[0] === "a" ? "first" : "second"
  return { ...layout, [part]: resizeSplit(layout[part], path.slice(1), ratio) }
}

/** Where every pane goes, and the area each split shares out. */
function placePanes<T>(layout: PaneLayout<T>, area: PaneRect = { x: 0, y: 0, width: 1, height: 1 }, path = ""): { panes: Map<number, PaneRect>; splits: { path: string; row: boolean; ratio: number; area: PaneRect }[] } {
  if (!isSplit(layout)) return { panes: new Map([[layout.id, area]]), splits: [] }
  const { ratio } = layout
  const row = layout.split === "row"
  const [a, b] = row
    ? [{ ...area, width: area.width * ratio }, { ...area, x: area.x + area.width * ratio, width: area.width * (1 - ratio) }]
    : [{ ...area, height: area.height * ratio }, { ...area, y: area.y + area.height * ratio, height: area.height * (1 - ratio) }]
  const [first, second] = [placePanes(layout.first, a, `${path}a`), placePanes(layout.second, b, `${path}b`)]
  return { panes: new Map([...first.panes, ...second.panes]), splits: [{ path, row, ratio, area }, ...first.splits, ...second.splits] }
}

const near = 1e-6

/** The pane next to one on a side: the one sharing most of that edge. */
function paneBeside(places: Map<number, PaneRect>, id: number, side: PaneSide): number | undefined {
  const at = places.get(id)!
  const shared = (r: PaneRect) => {
    const touches = { left: r.x + r.width - at.x, right: r.x - at.x - at.width, top: r.y + r.height - at.y, bottom: r.y - at.y - at.height }[side]
    if (Math.abs(touches) > near) return 0
    return side === "left" || side === "right" ? Math.min(r.y + r.height, at.y + at.height) - Math.max(r.y, at.y) : Math.min(r.x + r.width, at.x + at.width) - Math.max(r.x, at.x)
  }
  const [best] = [...places].filter(([other]) => other !== id).map(([other, r]) => ({ other, by: shared(r) })).sort((a, b) => b.by - a.by)
  return best && best.by > near ? best.other : undefined
}

/** A layout read from storage; null when it isn't one, or none of its panes can still be shown. */
function parsePaneLayout<T>(json: string | null, restore: (value: unknown) => T | null): PaneLayout<T> | null {
  const ids = new Set<number>()
  const read = (v: unknown): PaneLayout<unknown> => {
    const o = v as Partial<PaneSplit<unknown> & PaneLeaf<unknown>>
    if (o.split === "row" || o.split === "column") {
      if (typeof o.ratio !== "number" || !(o.ratio > 0 && o.ratio < 1)) throw new Error("ratio")
      return { split: o.split, ratio: o.ratio, first: read(o.first), second: read(o.second) }
    }
    if (!Number.isSafeInteger(o.id) || ids.has(o.id!)) throw new Error("id")
    ids.add(o.id!)
    return { id: o.id!, value: o.value }
  }
  try {
    return mapPanes(read(JSON.parse(json ?? "")), ({ id, value }) => {
      const kept = restore(value)
      return kept === null ? null : { id, value: kept }
    })
  } catch {
    return null
  }
}

/**
 * The layout of a `Panes`, kept in this browser under `storageKey`. `restore` checks a pane's value read back from
 * there: null drops the pane (what it showed is gone). `initial` is the first layout, and the one used when nothing is left.
 * Read once: give the component a `key` when `storageKey` changes.
 */
function usePaneLayout<T>({ storageKey, initial, restore }: { storageKey: string; initial: () => PaneLayout<T>; restore: (value: unknown) => T | null }) {
  const [layout, setLayout] = React.useState<PaneLayout<T>>(() => {
    try {
      return parsePaneLayout(localStorage.getItem(storageKey), restore) ?? initial()
    } catch {
      return initial() // storage refused
    }
  })
  const change = React.useCallback(
    (next: PaneLayout<T>) => {
      setLayout(next)
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // Private mode, or full: the layout lasts for the page.
      }
    },
    [storageKey]
  )
  return [layout, change] as const
}

export {
  closePane,
  insertPane,
  movePane,
  nextPaneId,
  paneBeside,
  paneColumns,
  paneList,
  parsePaneLayout,
  placePanes,
  resizeSplit,
  swapPanes,
  usePaneLayout,
  mapPanes,
  type PaneLayout,
  type PaneLeaf,
  type PaneRect,
  type PaneSide,
}
