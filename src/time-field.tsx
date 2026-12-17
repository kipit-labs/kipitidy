import { Popover } from "radix-ui";
import { X } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { FloatingInput } from "./floating-input.js";

const pad = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5));

/**
 * A time of day as HH:MM, picked from an hour and a minute column (5-minute steps). A form field with name/defaultValue
 * (onChange hears each pick), or with onPick, a field that hands each picked time over and empties again.
 */
export function TimeField({
  label,
  name,
  defaultValue = "",
  description,
  onChange,
  onPick,
  hoursLabel = "Hours",
  minutesLabel = "Minutes",
  openAtHour = "20",
}: {
  label: string;
  name?: string;
  defaultValue?: string;
  description?: string;
  onChange?: (time: string) => void;
  onPick?: (time: string) => void;
  /** Accessible names of the hour and minute columns. */
  hoursLabel?: string;
  minutesLabel?: string;
  /** The hour the list opens scrolled to while no time is picked, as "HH". */
  openAtHour?: string;
}) {
  const [initialHour = "", initialMinute = ""] = defaultValue ? defaultValue.split(":") : [];
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);
  const [open, setOpen] = useState(false);
  const value = hour && minute ? `${hour}:${minute}` : "";
  const done = (h: string, m: string) => {
    if (!h || !m) return;
    setOpen(false);
    if (!onPick) return onChange?.(`${h}:${m}`);
    onPick(`${h}:${m}`);
    setHour("");
    setMinute("");
  };
  // A minute saved off the 5-minute grid stays pickable.
  const minutes = minute && !MINUTES.includes(minute) ? [...MINUTES, minute].sort() : MINUTES;
  const column = (aria: string, items: string[], selected: string, pick: (v: string) => void) => (
    <div role="listbox" aria-label={aria} className="relative flex h-56 w-14 flex-col gap-0.5 overflow-y-auto pr-1">
      {items.map((v) => (
        <button
          key={v}
          type="button"
          role="option"
          aria-selected={v === selected}
          // Opens scrolled to the picked value, or to openAtHour when none.
          ref={(el) => {
            // Scrolls the column only: scrollIntoView would also move the page behind the popover.
            const list = el?.parentElement;
            if (v === (selected || (items === HOURS ? openAtHour : "")) && el && list) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2;
          }}
          onClick={() => pick(v)}
          className={cn(
            "shrink-0 rounded-md py-1.5 text-sm tabular-nums outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
            v === selected && "bg-primary text-primary-foreground hover:bg-primary"
          )}
        >
          {v}
        </button>
      ))}
    </div>
  );
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <div>
          <FloatingInput
            key={value ? "set" : "empty"}
            label={label}
            description={description}
            readOnly
            floatOnFocus={false}
            value={value}
            onClick={() => setOpen(true)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") && (e.preventDefault(), setOpen(true))}
            inputClassName="cursor-pointer caret-transparent tabular-nums"
          />
          {name && <input type="hidden" name={name} value={value} />}
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={4} className="z-50 flex gap-2 rounded-xl border bg-popover p-2 text-popover-foreground shadow-md">
          {column(hoursLabel, HOURS, hour, (h) => {
            setHour(h);
            done(h, minute);
          })}
          {column(minutesLabel, minutes, minute, (m) => {
            setMinute(m);
            done(hour, m);
          })}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Several times of day, each added with a TimeField and removable, sent as "HH:MM,HH:MM" under name. */
export function TimesField({
  label,
  name,
  description,
  defaultValue = [],
  removeLabel = (time) => `Remove ${time}`,
  ...labels
}: {
  label: string;
  name: string;
  description?: string;
  defaultValue?: string[];
  /** Accessible name of a time's remove button. */
  removeLabel?: (time: string) => string;
} & Pick<ComponentProps<typeof TimeField>, "hoursLabel" | "minutesLabel" | "openAtHour">) {
  const [times, setTimes] = useState(defaultValue);
  const hidden = useRef<HTMLInputElement>(null);
  // Lets form listeners (a live preview) see the new value, as a typed input would.
  useEffect(() => {
    hidden.current?.form?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [times]);
  return (
    <div className="space-y-2">
      <TimeField {...labels} label={label} description={description} onPick={(v) => setTimes((ts) => (ts.includes(v) ? ts : [...ts, v].sort()))} />
      {times.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {times.map((v) => (
            <span key={v} className="inline-flex items-center gap-1 rounded-full bg-muted py-1 pr-1 pl-3 text-sm tabular-nums">
              {v}
              <button
                type="button"
                aria-label={removeLabel(v)}
                onClick={() => setTimes((ts) => ts.filter((x) => x !== v))}
                className="rounded-full p-0.5 text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
      <input ref={hidden} type="hidden" name={name} value={times.join(",")} />
    </div>
  );
}
