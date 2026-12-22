import * as React from "react"

/** Chrome's install prompt event, not in TypeScript's DOM types. */
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

/**
 * How the app can be installed here: with the browser's prompt ("prompt": Chrome, Edge, Android), by hand on iPhone and
 * iPad ("ios": Share, then Add to Home Screen), or not at all ("none": installed already, the card dismissed, or a
 * browser that can't).
 */
export type InstallState = "prompt" | "ios" | "none"

const DISMISSED = "kipitidy.install-dismissed"

let listening = false
let deferred: InstallPrompt | null = null
let installed = false
let dismissed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** iPhone or iPad. iPadOS's Safari says it's a Mac, but a Mac has no touch screen. */
export const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/**
 * Keeps the browser's install prompt for `InstallCard`. Call it in the app's entry file, before React renders: the
 * browser fires the prompt once, maybe before the card mounts. A call and not an import's side effect, so that apps
 * without the card keep the browser's own install banner.
 */
export function listenForInstall() {
  if (listening) return
  listening = true
  installed = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true
  try {
    dismissed = localStorage.getItem(DISMISSED) === "1"
  } catch {
    // Storage blocked: the card shows each visit.
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault()
    deferred = e as InstallPrompt
    emit()
  })
  window.addEventListener("appinstalled", () => {
    installed = true
    deferred = null
    emit()
  })
}

function subscribe(onChange: () => void) {
  listenForInstall()
  listeners.add(onChange)
  return () => listeners.delete(onChange)
}

function snapshot(): InstallState {
  if (!listening || installed || dismissed) return "none"
  return deferred ? "prompt" : isIOS() ? "ios" : "none"
}

/** How the app can be installed here, kept up to date. "none" on the server and while hydrating. */
export const useInstall = () => React.useSyncExternalStore(subscribe, snapshot, () => "none" as const)

/** Opens the browser's install prompt, which works once. False when there is none, or it is open already. */
export async function install() {
  const e = deferred
  if (!e) return false
  deferred = null // a double click must not prompt twice: the browser rejects it
  try {
    await e.prompt()
    if ((await e.userChoice).outcome === "accepted") installed = true
  } catch (err) {
    deferred ??= e
    throw err
  } finally {
    emit()
  }
  return true
}

/** Hides the card on this device for good. */
export function dismissInstall() {
  dismissed = true
  try {
    localStorage.setItem(DISMISSED, "1")
  } catch {
    // Storage blocked: hidden until the page reloads.
  }
  emit()
}
