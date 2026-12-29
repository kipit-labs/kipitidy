import * as React from "react"
import { TriangleAlert } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog.js"
import { Button } from "./button.js"
import { splitLabel } from "./confirm-name.js"
import { CopyButton } from "./copy-button.js"
import { Input } from "./input.js"

/**
 * A field asking to type a name before something destructive. The name sits above it, to copy: a click on it selects
 * it, for pages served without HTTPS, where browsers give no clipboard to the button.
 */
function TypeToConfirm({
  name,
  label = `Type "${name}" to confirm`,
  value,
  onChange,
  autoFocus,
}: {
  name: string
  /** Quotes the name, which is then shown in its place. */
  label?: string
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}) {
  const input = React.useRef<HTMLInputElement>(null)
  const [before, after] = splitLabel(label, name)
  return (
    <div className="space-y-2">
      <p className="text-sm">
        {before}{" "}
        <span className="inline-flex max-w-full items-center gap-0.5 rounded-md bg-muted pr-0.5 pl-1.5 align-middle">
          <code className="min-w-0 py-0.5 font-mono break-all select-all">{name}</code>
          <CopyButton value={name} onCopy={() => input.current?.focus()} />
        </span>{" "}
        {after}
      </p>
      <Input
        ref={input}
        aria-label={label}
        autoComplete="off"
        autoFocus={autoFocus}
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl px-4 font-mono"
      />
    </div>
  )
}

/**
 * Asks before a destructive action. With typeToConfirm, the user must type
 * that name first; onConfirm receives what they typed.
 */
function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  destructive = true,
  typeToConfirm,
  typeToConfirmLabel,
  onConfirm,
  open: controlled,
  onOpenChange: setControlled,
  children,
}: {
  /** Without a trigger, open and onOpenChange control it (e.g. from a menu). */
  trigger?: React.ReactNode
  open?: boolean
  /** Called on open, on close and after confirming. */
  onOpenChange?: (open: boolean) => void
  title: string
  description?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  typeToConfirm?: string
  /** Label of the field typeToConfirm asks for, naming it; defaults to `Type "<name>" to confirm`. */
  typeToConfirmLabel?: string
  onConfirm: (typed: string) => void
  /** Shown between the header and the type-to-confirm field, e.g. options. */
  children?: React.ReactNode
}) {
  const [own, setOwn] = React.useState(false)
  const open = controlled ?? own
  const [typed, setTyped] = React.useState("")
  const ok = !typeToConfirm || typed === typeToConfirm

  const onOpenChange = (next: boolean) => {
    setOwn(next)
    setControlled?.(next)
    if (!next) setTyped("")
  }
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ok) return
    onConfirm(typed)
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent>
        <form onSubmit={onSubmit} className="contents">
          <AlertDialogHeader>
            {destructive && (
              <AlertDialogMedia className="bg-destructive/10 text-destructive">
                <TriangleAlert />
              </AlertDialogMedia>
            )}
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
          </AlertDialogHeader>
          {children}
          {typeToConfirm && (
            <TypeToConfirm autoFocus name={typeToConfirm} label={typeToConfirmLabel} value={typed} onChange={setTyped} />
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
            <Button
              type="submit"
              disabled={!ok}
              className={destructive ? "bg-destructive text-white hover:bg-[color-mix(in_oklab,var(--destructive),var(--foreground)_12%)] active:bg-[color-mix(in_oklab,var(--destructive),var(--foreground)_20%)] dark:text-background" : undefined}
            >
              {confirmLabel}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { ConfirmDialog, TypeToConfirm }
