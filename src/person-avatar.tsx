import * as React from "react"
import { cn } from "cn"

import { Avatar, AvatarFallback, AvatarImage } from "./avatar.js"
import { Critter } from "./critter.js"

type Person = {
  id: string
  /** Draws the critter instead of `id`: an id shared between apps gives a person the same face in all of them. */
  avatarId?: string
  name?: string
}

/** A person's picture, or the critter of their avatarId (else id) while it loads or when there is none. */
function PersonAvatar({
  person,
  src,
  className,
  ...props
}: React.ComponentProps<typeof Avatar> & { person: Person; src?: string }) {
  return (
    // The critter's tile is a rounded square, so pictures are too. The ring is for pictures: a tile has its own edge.
    <Avatar
      className={cn("rounded-[27%] after:pointer-events-none after:rounded-[inherit] not-has-data-[slot=avatar-image]:after:hidden", className)}
      {...props}
    >
      {src && <AvatarImage src={src} alt={person.name} className="rounded-[inherit]" />}
      <AvatarFallback className="rounded-[inherit] bg-transparent">
        {/* Seeded by id so it survives name changes. */}
        <Critter id={person.avatarId || person.id} title={person.name} />
      </AvatarFallback>
    </Avatar>
  )
}

export { PersonAvatar, type Person }
