import * as React from "react"
import { Slot } from "radix-ui"

/** Whether a `TooltipProvider` is above. */
export const Provided = React.createContext(false)

/** Whether it is inside a tooltip's trigger: a button there doesn't add its own. */
export const Tipped = React.createContext(false)

/**
 * Between a tooltip that says the control's name and the control: drops Radix's description of the one by the other,
 * which screen readers would say after the same name. The control keeps a description of its own.
 */
export const Undescribed = ({ "aria-describedby": _, ...props }: React.ComponentProps<typeof Slot.Root>) =>
  React.createElement(Slot.Root, props)
