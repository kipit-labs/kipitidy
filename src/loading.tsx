import { cn } from "cn"

import { Spinner } from "./spinner.js"

/** What a page or block shows while its data loads. */
function Loading({
  className,
  label = "Loading",
}: {
  className?: string
  /** The spinner's accessible name. */
  label?: string
}) {
  return (
    <div className={cn("flex justify-center py-12 text-muted-foreground", className)}>
      <Spinner className="size-6" aria-label={label} />
    </div>
  )
}

export { Loading }
