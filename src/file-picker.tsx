import * as React from "react"
import { cn } from "cn"
import { ArrowDownIcon, FileIcon, FolderOpenIcon, PaperclipIcon, XIcon } from "lucide-react"

import { Button } from "./button.js"

/** Bytes as "1.2 GB", "340 kB", in the reader's locale ("1,2 Go" in French). Decimal units, as disks count. */
function formatBytes(bytes: number, locale?: string) {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const
  let i = 0
  let n = bytes
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000
    i++
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[i],
    unitDisplay: "short",
    maximumFractionDigits: i < 2 ? 0 : 1,
  }).format(n)
}

/**
 * The files of a drop. With `folder`, dropped folders are walked and each file gets its path from the drop as
 * `webkitRelativePath` (as a folder picked through the input has); without it, folders are left out.
 */
async function droppedFiles(dt: DataTransfer, folder = false): Promise<File[]> {
  const entries = [...dt.items].map((i) => i.webkitGetAsEntry?.()).filter((e): e is FileSystemEntry => !!e)
  if (entries.length === 0) return [...dt.files]
  const out: File[] = []
  // An entry the browser can't read (gone, no permission) is left out; the rest of the drop still comes through.
  const walk = async (entry: FileSystemEntry, prefix: string): Promise<void> => {
    if (entry.isFile) {
      const file = await new Promise<File>((res, rej) => (entry as FileSystemFileEntry).file(res, rej)).catch(() => null)
      if (!file) return
      // The getter is read-only on File.prototype; an own property shadows it with the drop's path.
      if (prefix) Object.defineProperty(file, "webkitRelativePath", { value: prefix + entry.name })
      out.push(file)
    } else if (entry.isDirectory && folder) {
      const reader = (entry as FileSystemDirectoryEntry).createReader()
      // readEntries returns batches until an empty one.
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((res, rej) => reader.readEntries(res, rej)).catch(() => [])
        if (batch.length === 0) break
        for (const e of batch) await walk(e, `${prefix}${entry.name}/`)
      }
    }
  }
  for (const e of entries) await walk(e, "")
  return out
}

const hasFiles = (e: React.DragEvent | DragEvent) => !!e.dataTransfer?.types.includes("Files")

/**
 * Whether files are being dragged over an element, without flickering as the pointer crosses its children: enter and
 * leave are counted, and the drop hands over the files.
 */
function useFileDrop(onDrop: (dt: DataTransfer) => void, disabled?: boolean) {
  const depth = React.useRef(0)
  const [over, setOver] = React.useState(false)
  const reset = () => {
    depth.current = 0
    setOver(false)
  }
  const handlers = {
    onDragEnter: (e: React.DragEvent | DragEvent) => {
      if (disabled || !hasFiles(e)) return
      e.preventDefault()
      if (depth.current++ === 0) setOver(true)
    },
    onDragOver: (e: React.DragEvent | DragEvent) => {
      // Without preventDefault here the browser opens the file instead of dropping it.
      if (!disabled && hasFiles(e)) e.preventDefault()
    },
    onDragLeave: (e: React.DragEvent | DragEvent) => {
      if (disabled || !hasFiles(e)) return
      if (--depth.current <= 0) reset()
    },
    onDrop: (e: React.DragEvent | DragEvent) => {
      if (disabled || !hasFiles(e)) return
      // A zone inside a page-wide overlay took this drop first: the overlay only hides.
      const taken = e.defaultPrevented
      e.preventDefault()
      reset()
      if (!taken && e.dataTransfer) onDrop(e.dataTransfer)
    },
  }
  return { over, handlers }
}

type PickerInputProps = {
  onFiles: (files: File[]) => void
  multiple?: boolean
  /** As the input's `accept`; only the browser's picker applies it, so check dropped files yourself. */
  accept?: string
  /** Pick folders (the input's `webkitdirectory`); each file keeps its path in `webkitRelativePath`. */
  folder?: boolean
  disabled?: boolean
}

/** A hidden file input and what opens it and takes drops: shared by both variants. */
function usePicker({ onFiles, multiple, folder, disabled }: PickerInputProps) {
  const input = React.useRef<HTMLInputElement>(null)
  const give = (files: File[]) => {
    const list = multiple ? files : files.slice(0, 1)
    if (list.length) onFiles(list)
  }
  const drop = useFileDrop((dt) => void droppedFiles(dt, folder).then(give), disabled)
  return { input, give, open: () => input.current?.click(), ...drop }
}

function HiddenInput({
  picker,
  multiple,
  accept,
  folder,
  disabled,
}: Omit<PickerInputProps, "onFiles"> & { picker: ReturnType<typeof usePicker> }) {
  return (
    <input
      ref={picker.input}
      type="file"
      className="hidden"
      tabIndex={-1}
      aria-hidden="true"
      multiple={multiple || folder}
      accept={accept}
      disabled={disabled}
      {...(folder ? { webkitdirectory: "" } : {})}
      onChange={(e) => {
        picker.give([...(e.target.files ?? [])])
        // Picking the same file again must fire change again.
        e.target.value = ""
      }}
    />
  )
}

/** The three file cards of the zone, fanning out and lifting while files are over it. */
function FanCards() {
  const card =
    "absolute top-3 left-[42px] h-[62px] w-12 rounded-lg border transition-transform duration-200 ease-out motion-reduce:transition-none"
  return (
    <div aria-hidden="true" className="relative h-[84px] w-[132px]">
      <div
        className={cn(
          card,
          "-translate-x-3.5 -rotate-9 bg-muted group-data-[over=true]/zone:-translate-x-7.5 group-data-[over=true]/zone:-rotate-18"
        )}
      />
      <div
        className={cn(
          card,
          "translate-x-3.5 rotate-9 bg-muted group-data-[over=true]/zone:translate-x-7.5 group-data-[over=true]/zone:rotate-18"
        )}
      />
      <div className={cn(card, "flex flex-col overflow-hidden bg-card group-data-[over=true]/zone:-translate-y-2.5")}>
        <div className="h-2 bg-primary" />
        <div className="flex flex-1 items-center justify-center">
          <ArrowDownIcon className="size-5" />
        </div>
      </div>
    </div>
  )
}

type ZoneProps = PickerInputProps & {
  variant?: "zone"
  /** The zone's heading, e.g. "Drop files here". */
  title: React.ReactNode
  /** The heading while files are over the zone, e.g. "Release to upload". Defaults to `title`. */
  overTitle?: React.ReactNode
  /** A line under the heading: limits, what happens next. */
  hint?: React.ReactNode
  /** The picker button's label, e.g. "Choose files". */
  buttonLabel: React.ReactNode
  className?: string
}

type FieldProps = PickerInputProps & {
  variant: "field"
  /** The field's label, as FloatingInput's. */
  label: string
  /** What the empty field says, e.g. "Choose or drop". */
  placeholder: React.ReactNode
  /** The picked file, shown with its size and a remove button; none shows the empty field. */
  value?: File | null
  /** Removes the picked file. */
  onClear?: () => void
  /** The remove button's accessible name, e.g. "Remove ridge-loop.gpx". */
  clearLabel?: string
  /** Helper text under the field; with `aria-invalid`, the reason it was refused. */
  description?: React.ReactNode
  "aria-invalid"?: boolean | "true" | "false"
  className?: string
}

type FilePickerProps = ZoneProps | FieldProps

/**
 * Picks files with the browser's picker or takes them dropped, and gives them as `File[]`. `zone` is a drop zone
 * with a picker button; `field` a compact form field for one file. The upload itself is the app's.
 */
function FilePicker(props: FilePickerProps) {
  return props.variant === "field" ? <FileField {...props} /> : <FileZone {...props} />
}

function FileZone({ title, overTitle, hint, buttonLabel, className, ...input }: ZoneProps) {
  const picker = usePicker(input)
  return (
    <div
      data-slot="file-picker"
      data-over={picker.over}
      aria-disabled={input.disabled || undefined}
      {...picker.handlers}
      className={cn(
        "group/zone flex flex-col items-center justify-center gap-4 rounded-2xl border-[1.5px] border-dashed border-input bg-card px-8 py-8 text-center transition-[background-color,border-color,box-shadow] duration-150",
        "data-[over=true]:border-solid data-[over=true]:border-primary data-[over=true]:bg-primary/10 data-[over=true]:ring-4 data-[over=true]:ring-primary/20",
        "aria-disabled:opacity-60",
        className
      )}
    >
      <FanCards />
      <div className="space-y-1.5">
        <p className="text-base font-semibold tracking-tight" aria-live="polite">
          {picker.over ? (overTitle ?? title) : title}
        </p>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      <HiddenInput picker={picker} {...input} />
      <Button type="button" variant="outline" disabled={input.disabled} onClick={picker.open}>
        <FolderOpenIcon />
        {buttonLabel}
      </Button>
    </div>
  )
}

function FileField({
  label,
  placeholder,
  value,
  onClear,
  clearLabel = "Remove",
  description,
  className,
  "aria-invalid": invalid,
  ...input
}: FieldProps) {
  const picker = usePicker(input)
  const id = React.useId()
  const descriptionId = description ? `${id}-description` : undefined
  const isInvalid = invalid === true || invalid === "true"
  const frame = cn(
    "flex h-14 w-full min-w-0 items-center gap-2.5 rounded-xl border border-input text-left transition-[border-color,box-shadow,background-color]",
    "data-[over=true]:border-solid data-[over=true]:border-primary data-[over=true]:bg-primary/10 data-[over=true]:ring-3 data-[over=true]:ring-primary/20",
    isInvalid && "border-[1.5px] border-destructive ring-3 ring-destructive/20"
  )

  return (
    <div data-slot="file-picker" className={cn("space-y-1.5", className)}>
      <HiddenInput picker={picker} {...input} />
      {value ? (
        <div data-over={picker.over} {...picker.handlers} className={cn(frame, "pr-1.5 pl-3")}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted [&_svg]:size-4">
            <FileIcon />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="truncate text-sm font-medium">
              {value.name} <span className="font-mono text-xs font-normal text-muted-foreground">{formatBytes(value.size)}</span>
            </span>
          </span>
          {onClear && (
            <Button type="button" variant="ghost" size="icon-sm" aria-label={clearLabel} onClick={onClear}>
              <XIcon />
            </Button>
          )}
        </div>
      ) : (
        <button
          type="button"
          data-over={picker.over}
          disabled={input.disabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={descriptionId}
          onClick={picker.open}
          {...picker.handlers}
          className={cn(
            frame,
            "cursor-pointer border-[1.5px] border-dashed px-4 outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
          )}
        >
          <PaperclipIcon className={cn("size-4 shrink-0", isInvalid ? "text-destructive" : "text-muted-foreground")} />
          <span className="flex min-w-0 flex-col">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="truncate text-sm">{placeholder}</span>
          </span>
        </button>
      )}
      {description && (
        <p id={descriptionId} className={cn("px-1 text-xs", isInvalid ? "text-destructive" : "text-muted-foreground")}>
          {description}
        </p>
      )}
    </div>
  )
}

type FileDropOverlayProps = {
  onFiles: (files: File[]) => void
  /** The overlay's heading, e.g. "Drop to upload to the Library". */
  title: React.ReactNode
  hint?: React.ReactNode
  /** Walk dropped folders, as FilePicker's `folder`. */
  folder?: boolean
  /** Take drops anywhere on the page (window listeners), not only over the children. */
  page?: boolean
  disabled?: boolean
  className?: string
  children?: React.ReactNode
}

/**
 * Makes its children, or the whole page, a drop zone: an overlay with a dashed frame shows only while files are
 * dragged over, and the drop gives them as `File[]`. Pair it with a FilePicker or a picker button for keyboards.
 */
function FileDropOverlay({ onFiles, title, hint, folder, page, disabled, className, children }: FileDropOverlayProps) {
  const give = (dt: DataTransfer) => void droppedFiles(dt, folder).then((f) => f.length && onFiles(f))
  const drop = useFileDrop(give, disabled)
  // Over a FilePicker inside it, that picker shows the drop, not the overlay.
  const [inner, setInner] = React.useState(false)
  const handlers = {
    ...drop.handlers,
    onDragOver: (e: React.DragEvent | DragEvent) => {
      drop.handlers.onDragOver(e)
      setInner(!!(e.target as Element | null)?.closest?.('[data-slot="file-picker"]'))
    },
  }
  const over = drop.over && !inner
  const latest = React.useRef(handlers)
  latest.current = handlers

  React.useEffect(() => {
    if (!page) return
    const names = ["dragenter", "dragover", "dragleave", "drop"] as const
    const keys = { dragenter: "onDragEnter", dragover: "onDragOver", dragleave: "onDragLeave", drop: "onDrop" } as const
    const listeners = names.map((n) => [n, (e: DragEvent) => latest.current[keys[n]](e)] as const)
    for (const [n, l] of listeners) window.addEventListener(n, l)
    return () => {
      for (const [n, l] of listeners) window.removeEventListener(n, l)
    }
  }, [page])

  return (
    <div data-slot="file-drop-overlay" className={cn("relative", className)} {...(page ? {} : handlers)}>
      {children}
      {over && (
        <div
          className={cn(
            "pointer-events-none z-50 flex bg-background/70 p-3",
            page ? "fixed inset-0" : "absolute inset-0 rounded-[inherit]"
          )}
        >
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary bg-primary/10 text-center">
            <ArrowDownIcon className="size-6" aria-hidden="true" />
            <p className="text-lg font-semibold tracking-tight">{title}</p>
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
          </div>
        </div>
      )}
    </div>
  )
}

export { FilePicker, FileDropOverlay, droppedFiles, formatBytes, type FilePickerProps, type FileDropOverlayProps }
