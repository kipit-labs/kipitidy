import * as React from "react"
import { cn } from "cn"

/**
 * One group of a settings page: its title over a card of rows with a line between them. A SettingRow is a row, and so is
 * any other child (a field, a list), so what an app adds lines up with the rest.
 */
function SettingsGroup({
  title,
  description,
  actions,
  children,
  className,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section data-slot="settings-group" aria-labelledby={title ? id : undefined} className={cn("scroll-mt-20 space-y-3", className)} {...props}>
      {(title || description || actions) && (
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="min-w-0 space-y-0.5">
            {title && (
              <h2 id={id} className="font-heading text-base font-semibold">
                {title}
              </h2>
            )}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {/* A fieldset's padding starts under its legend, so the legend takes the top one. */}
      <div className="@container/settings divide-y rounded-xl bg-card px-5 text-sm text-card-foreground ring-1 ring-foreground/10 *:py-3.5 [&>fieldset]:pt-0 [&>fieldset>legend]:pt-3.5">
        {children}
      </div>
    </section>
  )
}

/**
 * One setting of a SettingsGroup: its label, its value, a muted hint, and the control that changes it (children). The
 * label is a column of its own when the group is wide enough, and goes over the value below that.
 */
function SettingRow({
  label,
  value,
  hint,
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode; value?: React.ReactNode; hint?: React.ReactNode }) {
  const id = React.useId()
  return (
    <div
      data-slot="setting-row"
      role="group"
      aria-labelledby={id}
      className={cn(
        "grid min-h-8 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 @md/settings:grid-cols-[9rem_minmax(0,1fr)_auto]",
        className
      )}
      {...props}
    >
      <div id={id} className="text-muted-foreground">
        {label}
      </div>
      {(value || hint) && (
        <div className="col-start-1 min-w-0 @md/settings:col-start-2">
          {value && <div className="font-medium wrap-anywhere">{value}</div>}
          {hint && <div className="text-xs text-muted-foreground wrap-anywhere">{hint}</div>}
        </div>
      )}
      {children && (
        <div className={cn("col-start-2 row-start-1 min-w-0 justify-self-end @md/settings:col-start-3 @md/settings:row-span-1", (value || hint) && "row-span-2")}>
          {children}
        </div>
      )}
    </div>
  )
}

export { SettingsGroup, SettingRow }
