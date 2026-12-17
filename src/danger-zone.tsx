import * as React from "react"

import { Section } from "./section.js"

/** A card holding irreversible actions. */
function DangerZone({
  children,
  title = "Danger zone",
  description,
}: {
  children: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
}) {
  return (
    <Section
      className="ring-destructive/30"
      title={<span className="text-destructive">{title}</span>}
      description={description}
      actions={children}
    />
  )
}

export { DangerZone }
