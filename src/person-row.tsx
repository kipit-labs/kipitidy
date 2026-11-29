import * as React from "react"
import { cn } from "cn"

import { PersonAvatar, type Person } from "./person-avatar.js"

/** A person in a list: avatar, name, an optional muted line and an optional trailing action. */
function PersonRow({
  person,
  src,
  meta,
  action,
  className,
  ...props
}: React.ComponentProps<"div"> & { person: Person; src?: string; meta?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div data-slot="person-row" className={cn("flex min-w-0 items-center gap-3", className)} {...props}>
      <PersonAvatar person={person} src={src} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{person.name}</p>
        {meta && <div className="truncate text-xs text-muted-foreground">{meta}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export { PersonRow }
