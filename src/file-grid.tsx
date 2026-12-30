import * as React from "react"
import { cn } from "cn"

/** Files, folders or documents as tiles, as many a row as fit and never fewer than two. Its children are `FileTile`s. */
function FileGrid({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="file-grid"
      // Safari takes a list without bullets for no list at all.
      role="list"
      className={cn("grid grid-cols-[repeat(auto-fill,minmax(min(12rem,calc(50%-0.375rem)),1fr))] gap-3", className)}
      {...props}
    />
  )
}

/**
 * One tile of a FileGrid. With a `preview` (an image with `alt=""`, or an icon with the file's extension under it:
 * `<><FileVideo />MKV</>`) it is a tall tile; without, a short one with its `icon` beside the name, as for folders. `link` is the app's own link, e.g.
 * `<Link to="/documents/1" />`: it gets the name and covers the tile, under the `actions`.
 */
function FileTile({
  name,
  link,
  icon,
  preview,
  meta,
  actions,
  className,
  ...props
}: Omit<React.ComponentProps<"li">, "children"> & {
  /** Two lines at most; a `FileName` keeps to one, with its extension. */
  name: React.ReactNode
  link?: React.ReactElement<{ className?: string }>
  icon?: React.ReactNode
  preview?: React.ReactNode
  /** The muted line under the name: a size, a date. */
  meta?: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <li
      data-slot="file-tile"
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-xl bg-card text-sm text-card-foreground ring-1 ring-foreground/10 has-[[data-slot=file-tile-name]>:focus-visible]:ring-3 has-[[data-slot=file-tile-name]>:focus-visible]:ring-ring/50",
        link && "transition-colors hover:bg-muted",
        className
      )}
      {...props}
    >
      {preview && (
        <div className="flex h-36 shrink-0 flex-col items-center justify-center gap-1.5 overflow-hidden border-b bg-muted text-xs font-semibold text-muted-foreground [&>img]:size-full [&>img]:object-cover [&>img]:object-top [&>svg]:size-9 [&>svg]:stroke-[1.5]">
          {preview}
        </div>
      )}
      <div className={cn("flex flex-1 gap-2.5 p-3", preview ? "items-start" : "items-center")}>
        {icon && <span className="shrink-0 text-muted-foreground [&>svg]:size-5">{icon}</span>}
        <div className="min-w-0 flex-1">
          <div data-slot="file-tile-name" className="line-clamp-2 font-medium wrap-anywhere">
            {link ? React.cloneElement(link, { className: cn("outline-none after:absolute after:inset-0", link.props.className) }, name) : name}
          </div>
          {meta && <div className="truncate text-xs text-muted-foreground">{meta}</div>}
        </div>
        {/* Over the link. */}
        {actions && <div className="relative z-10 -my-1 -mr-1.5 flex shrink-0 items-center">{actions}</div>}
      </div>
    </li>
  )
}

export { FileGrid, FileTile }
