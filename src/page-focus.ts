import * as React from "react"

const LAYER = "[role=dialog], [role=alertdialog], [role=menu], [role=listbox]"
/** A dialog or sheet: it gives the focus back to its trigger once closed, even when nothing in it had it. */
const MODAL = "[role=dialog][data-state], [role=alertdialog][data-state]"

/** The page's heading, shown (on phones a column can be hidden): its h1, else its first h2. The install card isn't the page. */
function shownHeading() {
  const main = document.querySelector("main")
  const shown = (tag: string) =>
    [...(main?.querySelectorAll<HTMLElement>(tag) ?? [])].find(
      (h) => h.getClientRects().length > 0 && !h.closest("[data-slot=install-card]")
    )
  return shown("h1") ?? shown("h2")
}

/**
 * Focuses the page's heading without scrolling: where the focus goes when what had it is gone. A page still loading has
 * none yet: `<main>` has the focus until the heading shows, unless the person moves it. Returns how to stop waiting.
 */
export function focusHeading() {
  const heading = shownHeading()
  const to = heading ?? document.querySelector("main")
  if (!to) return () => {}
  to.tabIndex = -1
  to.style.outline = "none" // focused for screen readers and the next Tab, not a control
  to.focus({ preventScroll: true })
  if (heading) return () => {}
  const seen = new MutationObserver(() => {
    const moved = document.activeElement !== to
    if (!moved && !shownHeading()) return
    seen.disconnect()
    if (!moved) focusHeading()
  })
  seen.observe(to, { childList: true, subtree: true })
  return () => seen.disconnect()
}

/**
 * Moves the focus to the new page's heading when `path` changes, as a page load would leave it at the top, so screen
 * readers say where they are and the keyboard starts there. Call it once, in the app's layout, with the router's
 * pathname: the first page, the query and the hash move nothing. A field the new page focuses keeps the focus, and a
 * menu, sheet or dialog that closes with the page change closes first; one left open keeps the focus.
 */
export function usePageFocus(path: string) {
  const last = React.useRef(path)
  const before = React.useRef<Element | null>(null)
  // This cleanup runs once the old page is gone and before the new one's autoFocus.
  React.useLayoutEffect(
    () => () => {
      before.current = document.activeElement
    },
    [path]
  )
  React.useEffect(() => {
    if (last.current === path) return
    last.current = path
    const at = document.activeElement
    // The new page took it, unless it is in a dialog: one closing takes it back from the new page's autoFocus.
    if (at && at !== document.body && at !== before.current && !at.closest(LAYER)) return

    let stop = () => {}
    // The button that sent a dialog's form, disabled meanwhile, loses the focus to the body: the dialog is the one on top.
    const layer =
      at?.closest<HTMLElement>(LAYER) ??
      (at === document.body ? [...document.querySelectorAll<HTMLElement>(MODAL)].at(-1) : undefined)
    let checks = 20 // a second at most: a layer can be left open, or stay mounted once closed
    let gone = !layer
    let pressed: Node | null = null
    const press = (e: Event) => {
      pressed = e.target as Node
    }
    // Radix gives the focus back to a layer's trigger in a timeout after closing it: go after that one. The trigger can
    // be in a layer closing too, e.g. the account's menu in the sidebar's sheet.
    const go = () => {
      const now = document.activeElement
      const on = now?.closest<HTMLElement>(LAYER)
      const closing = on?.dataset.state === "closed"
      if (layer && (layer.isConnected || closing) && checks-- > 0) return wait(50)
      if (layer?.isConnected && layer.dataset.state !== "closed") return // left open: the person is in it
      if (!gone) {
        gone = true
        return wait(50)
      }
      const moved =
        (now !== document.body && now?.contains(pressed)) ||
        (on ? !closing : now?.closest("input, textarea, select, [contenteditable]"))
      if (layer && moved) return
      stop = focusHeading()
    }
    const wait = (ms: number) => {
      const timer = setTimeout(go, ms)
      stop = () => clearTimeout(timer)
    }
    if (layer) document.addEventListener("pointerdown", press, true)
    wait(0)
    return () => {
      document.removeEventListener("pointerdown", press, true)
      stop()
    }
  }, [path])
}
