import { useEffect, useRef, useState, type ReactNode } from "react";
import { FloatingInput } from "./floating-input.js";
import { FloatingSelect } from "./floating-select.js";

/** A cron expression and how to say it, e.g. `["0 3 * * *", "Daily at 03:00"]`. */
export type CronPreset = [cron: string, label: string];

/** The preset's label, or the expression itself when it matches none. */
export function describeCron(cron: string, presets: CronPreset[]): string {
  return presets.find(([c]) => c === cron)?.[1] ?? cron;
}

/**
 * A preset select, plus a cron input when "Custom" is picked or the value
 * matches no preset. Renders two siblings so they sit in the caller's grid.
 */
export function CronField({
  value,
  onChange,
  presets,
  label = "When",
  description = "5 fields: minute, hour, day of month, month, day of week.",
  inputClassName,
}: {
  value: string;
  onChange: (cron: string) => void;
  presets: CronPreset[];
  label?: string;
  /** Under the custom input: the time zone, the syntax the scheduler takes. */
  description?: ReactNode;
  /** Classes for the custom input's wrapper, e.g. a column span. */
  inputClassName?: string;
}) {
  const isPreset = presets.some(([c]) => c === value);
  const [picked, setPicked] = useState(!isPreset);
  const custom = picked || !isPreset;
  // A value set from outside (a reset) shows its preset again.
  const emitted = useRef(value);
  useEffect(() => {
    if (value !== emitted.current) setPicked(!presets.some(([c]) => c === value));
    emitted.current = value;
  }, [value]);
  const emit = (cron: string) => {
    emitted.current = cron;
    onChange(cron);
  };

  return (
    <>
      <FloatingSelect
        label={label}
        value={custom ? "custom" : value}
        onValueChange={(v) => {
          setPicked(v === "custom");
          if (v !== "custom") emit(v);
        }}
        options={[...presets.map(([value, label]) => ({ value, label })), { value: "custom", label: "Custom cron…" }]}
      />
      {custom && (
        <FloatingInput
          label="Cron expression"
          required
          value={value}
          onChange={(e) => emit(e.target.value)}
          placeholder="30 2 * * 1-5"
          inputClassName="font-mono"
          className={inputClassName}
          description={description}
        />
      )}
    </>
  );
}
