import * as React from "react"
import { cn } from "cn"
import { Blobatar } from "@blobatar/react"

import { Avatar, AvatarFallback, AvatarImage } from "./avatar.js"

type Person = { id: string; name?: string }

/** A person's picture, or a blobatar generated from their id while it loads or when there is none. */
function PersonAvatar({
  person,
  src,
  className,
  ...props
}: React.ComponentProps<typeof Avatar> & { person: Person; src?: string }) {
  return (
    // The ring overlay would otherwise swallow the hover that animates the blobatar.
    <Avatar className={cn("after:pointer-events-none", className)} {...props}>
      {src && <AvatarImage src={src} alt={person.name} />}
      <AvatarFallback className="rounded-[inherit] bg-transparent">
        {/* Seeded by id so it survives name changes. Animating renders inline SVG, which is what lets hover
            reach the shapes. Important so icon sizing from containers (e.g. sidebar buttons) can't shrink it. */}
        <Blobatar name={person.id} animate="hover" title={person.name} className="size-full!" />
      </AvatarFallback>
    </Avatar>
  )
}

export { PersonAvatar, type Person }
