import type * as React from "react"

/**
 * Handlers keeping a `type="number"` field to numbers. Firefox shows whatever
 * is typed or pasted, while the field's value reads as empty.
 */
export function numberOnly({ type, min, onBeforeInput, onPaste }: React.ComponentProps<"input">): Pick<React.ComponentProps<"input">, "onBeforeInput" | "onPaste"> {
  if (type !== "number") return {}
  const refused = min !== undefined && min !== "" && Number(min) >= 0 ? /[^\d.,]/ : /[^\d.,-]/
  return {
    onBeforeInput: (e) => {
      onBeforeInput?.(e)
      if (!e.defaultPrevented && refused.test(e.data)) e.preventDefault()
    },
    // React has no beforeinput for a paste in Firefox.
    onPaste: (e) => {
      onPaste?.(e)
      if (e.defaultPrevented) return
      const text = e.clipboardData.getData("text")
      const number = text.replace(/\s/g, "")
      if (number === text && !refused.test(number)) return
      e.preventDefault()
      // execCommand, for the input event React listens to and the undo history.
      if (!refused.test(number)) document.execCommand("insertText", false, number)
    },
  }
}
