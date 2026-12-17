import { Popover } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import type { DateRange, DayPickerProps } from "react-day-picker";
import { enUS } from "react-day-picker/locale";
import { Calendar } from "./calendar.js";
import { FloatingInput } from "./floating-input.js";
import { useIsMobile } from "./use-mobile.js";

/** A react-day-picker locale (`import { fr } from "react-day-picker/locale"`): the calendar's and the shown date's language. */
type Locale = NonNullable<DayPickerProps["locale"]>;

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (v: string) => {
  const [y, m, d] = v.split("-").map(Number);
  return v ? new Date(y, m - 1, d) : undefined;
};

/**
 * A day as YYYY-MM-DD, picked on a calendar and shown in `locale`'s language: native date inputs follow the OS
 * locale instead. Controlled with value/onChange, or a form field with name/defaultValue.
 */
export function DateField({
  label,
  name,
  value,
  defaultValue = "",
  onChange,
  className,
  size,
  locale = enUS,
}: {
  label: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
  size?: "default" | "sm";
  locale?: Locale;
}) {
  const [own, setOwn] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const current = value ?? own;
  const date = parse(current);
  const hidden = useRef<HTMLInputElement>(null);
  // Lets form listeners (a live preview) see the new value, as a typed input would.
  useEffect(() => {
    hidden.current?.form?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [current]);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <div className={className}>
          <FloatingInput
            // Remounted once a day is set: the floating label doesn't notice a value set while the field is read-only.
            key={date ? "set" : "empty"}
            label={label}
            size={size}
            readOnly
            floatOnFocus={false}
            value={date ? new Intl.DateTimeFormat(locale.code, { dateStyle: "medium" }).format(date) : ""}
            onClick={() => setOpen(true)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") && (e.preventDefault(), setOpen(true))}
            inputClassName="cursor-pointer caret-transparent"
          />
          {name && <input ref={hidden} type="hidden" name={name} value={current} />}
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className="z-50 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md"
        >
          <Calendar
            locale={locale}
            mode="single"
            selected={date}
            defaultMonth={date}
            onSelect={(d) => {
              if (!d) return;
              setOwn(iso(d));
              onChange?.(iso(d));
              setOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** A period as two YYYY-MM-DD form fields (fromName, toName), picked as a range on one calendar. */
export function DateRangeField({
  label,
  fromName,
  toName,
  locale = enUS,
}: {
  label: string;
  fromName: string;
  toName: string;
  locale?: Locale;
}) {
  const mobile = useIsMobile();
  const [range, setRange] = useState<DateRange>({ from: undefined });
  const [open, setOpen] = useState(false);
  const hidden = useRef<HTMLInputElement>(null);
  useEffect(() => {
    hidden.current?.form?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [range]);
  const format = new Intl.DateTimeFormat(locale.code, { dateStyle: "medium" });
  const shown = range.from ? (range.to ? format.formatRange(range.from, range.to) : `${format.format(range.from)} – …`) : "";
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <div>
          <FloatingInput
            key={shown ? "set" : "empty"}
            label={label}
            readOnly
            floatOnFocus={false}
            value={shown}
            onClick={() => setOpen(true)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") && (e.preventDefault(), setOpen(true))}
            inputClassName="cursor-pointer caret-transparent"
          />
          <input ref={hidden} type="hidden" name={fromName} value={range.from ? iso(range.from) : ""} />
          <input type="hidden" name={toName} value={range.to ? iso(range.to) : ""} />
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={4} className="z-50 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md">
          <Calendar
            locale={locale}
            mode="range"
            numberOfMonths={mobile ? 1 : 2}
            selected={range}
            defaultMonth={range.from}
            // First click starts the period, the second ends it (the same day twice is a one-day period).
            onDayClick={(d) => {
              if (!range.from || range.to || d < range.from) return setRange({ from: d });
              setRange({ from: range.from, to: d });
              setOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
