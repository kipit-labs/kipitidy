import * as React from "react"
import { cn } from "cn"
import { CheckIcon, FileIcon, PauseIcon, PlayIcon, RotateCcwIcon, XIcon } from "lucide-react"

import { Button } from "./button.js"
import { FileName } from "./file-name.js"

type UploadState = "uploading" | "paused" | "failed" | "done"

type UploadRowProps = {
  /** The file's name, also the progress bar's accessible name. */
  name: string
  state: UploadState
  /** 0 to 100. */
  progress: number
  /** The line under the bar: "6.1 of 9.8 GB · 48 MB/s · 1 min left", why it failed, where it went. */
  status?: React.ReactNode
  /** The file's kind; a plain file icon by default. */
  icon?: React.ReactNode
  /** Shown in place of the percentage once done. */
  doneLabel?: React.ReactNode
  /** Each action shows when its callback is given and the state allows it: pause while uploading, resume while
   * paused, retry once failed, cancel (or hide, once done) always. */
  onPause?: () => void
  onResume?: () => void
  onRetry?: () => void
  onCancel?: () => void
  /** The actions' accessible names, e.g. `{ pause: "Pause Concert.mkv" }`. */
  actionLabels?: Partial<Record<"pause" | "resume" | "retry" | "cancel", string>>
  className?: string
}

const bar: Record<Exclude<UploadState, "done">, string> = {
  uploading: "bg-primary",
  paused: "bg-muted-foreground",
  failed: "bg-destructive",
}

/** One file going up: its kind, name, a progress bar, a status line and the actions its state allows. */
function UploadRow({
  name,
  state,
  progress,
  status,
  icon,
  doneLabel = "Done",
  onPause,
  onResume,
  onRetry,
  onCancel,
  actionLabels = {},
  className,
}: UploadRowProps) {
  const pct = Math.max(0, Math.min(100, Math.floor(progress)))
  const action = (show: unknown, onClick: (() => void) | undefined, label: string, children: React.ReactNode) =>
    show && onClick ? (
      <Button type="button" variant="ghost" size="icon-sm" aria-label={label} onClick={onClick}>
        {children}
      </Button>
    ) : null

  return (
    <div data-slot="upload-row" data-state={state} className={cn("flex items-center gap-3.5 py-3.5 pr-3 pl-4", className)}>
      <div className="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted [&_svg]:size-4">
        {icon ?? <FileIcon />}
        {state === "done" && (
          <span className="absolute -right-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground [&_svg]:size-3">
            <CheckIcon aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <FileName name={name} className="text-sm font-medium" />
          <span className="shrink-0 font-mono text-xs text-muted-foreground">{state === "done" ? doneLabel : `${pct}%`}</span>
        </div>
        {state !== "done" && (
          <div
            role="progressbar"
            aria-label={name}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-1 overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn("h-full rounded-full transition-[width] duration-200 motion-reduce:transition-none", bar[state])}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
        {status && (
          <span className={cn("text-xs wrap-anywhere", state === "failed" ? "text-destructive" : "text-muted-foreground")}>{status}</span>
        )}
      </div>
      <div className="flex shrink-0 gap-0.5">
        {action(state === "uploading", onPause, actionLabels.pause ?? "Pause", <PauseIcon />)}
        {action(state === "paused", onResume, actionLabels.resume ?? "Resume", <PlayIcon />)}
        {action(state === "failed", onRetry, actionLabels.retry ?? "Retry", <RotateCcwIcon />)}
        {action(true, onCancel, actionLabels.cancel ?? (state === "done" ? "Hide" : "Cancel"), <XIcon />)}
      </div>
    </div>
  )
}

export { UploadRow, type UploadRowProps, type UploadState }
