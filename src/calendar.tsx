import { ChevronLeft, ChevronRight } from "lucide-react"
import { type DayPickerProps, DayPicker, getDefaultClassNames } from "react-day-picker"
import { enUS } from "react-day-picker/locale"

import { cn } from "cn"

import { buttonVariants } from "./button.js"

/**
 * DayPicker styled with the app's tokens instead of the library stylesheet, whose unlayered rules beat Tailwind and
 * hard-code white text on the accent. Library class names stay alongside, so tests can still target them.
 * `locale` is a react-day-picker locale (`import { fr } from "react-day-picker/locale"`), English by default.
 */
function Calendar({ className, classNames, locale = enUS, ...props }: DayPickerProps) {
  const d = getDefaultClassNames()
  return (
    <DayPicker
      locale={locale}
      className={cn("w-fit", className)}
      classNames={{
        months: cn("relative flex flex-col gap-6 sm:flex-row", d.months),
        month: cn("flex flex-col gap-3", d.month),
        nav: cn("absolute inset-x-0 top-0 flex items-center justify-between", d.nav),
        button_previous: cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), d.button_previous),
        button_next: cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), d.button_next),
        month_caption: cn("flex h-8 items-center justify-center px-9 text-sm font-medium capitalize", d.month_caption),
        month_grid: cn("border-collapse", d.month_grid),
        weekdays: cn("flex", d.weekdays),
        weekday: cn("w-9 text-xs font-normal text-muted-foreground", d.weekday),
        week: cn("mt-1 flex", d.week),
        day: cn("size-9 p-0 text-center text-sm", d.day),
        day_button: cn(
          "size-9 rounded-md tabular-nums outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
          d.day_button
        ),
        today: cn("font-semibold text-primary", d.today),
        selected: cn("[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary", d.selected),
        // The band between the ends of a range; its days are "selected" too, so this undoes the filled button.
        range_middle: cn("bg-muted [&>button]:bg-transparent! [&>button]:text-foreground! [&>button]:hover:bg-background!", d.range_middle),
        range_start: cn("rounded-l-md bg-muted", d.range_start),
        range_end: cn("rounded-r-md bg-muted", d.range_end),
        outside: cn("text-muted-foreground opacity-50", d.outside),
        disabled: cn("opacity-50", d.disabled),
        hidden: cn("invisible", d.hidden),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => (orientation === "left" ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />),
      }}
      {...props}
    />
  )
}

export { Calendar }
