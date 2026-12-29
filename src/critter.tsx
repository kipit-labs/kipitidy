import * as React from "react"
import { cn } from "cn"

import { critterSvg } from "./critter-svg.js"

/**
 * A little creature drawn from an id: the same id always gives the same one. It fills its container, hops and blinks
 * on hover, and keeps only its eyes at 24px and below. `title` names it; without one it is decorative. Styled by
 * critter.css, which theme.css includes.
 */
function Critter({ id, title, className, style, ...props }: Omit<React.ComponentProps<"span">, "id" | "children"> & { id: string; title?: string }) {
  const { markup, color, onLight, tile } = React.useMemo(() => critterSvg(id), [id])
  return (
    <span
      data-slot="critter"
      className={cn("critter", className)}
      style={{ "--critter": color, "--critter-on-light": onLight, "--critter-tile-on-light": tile, ...style } as React.CSSProperties}
      {...props}
    >
      <svg viewBox="0 0 26 26" role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
        {title && <title>{title}</title>}
        <g dangerouslySetInnerHTML={{ __html: markup }} />
      </svg>
    </span>
  )
}

export { Critter }
