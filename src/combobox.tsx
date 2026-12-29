import { Plus } from "lucide-react";
import { Popover } from "radix-ui";
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { cn } from "cn";

export type ComboOption = { value: string; label: string; hint?: ReactNode; icon?: ReactNode };

/**
 * A text field suggesting options as you type, those starting with the text first; with `create`, the text itself
 * is offered last. Enter or a click picks; the field empties for the next pick. The input keeps the focus.
 */
export function Combobox({
  options,
  onPick,
  create,
  placeholder,
  label,
  className,
  inputClassName,
  onBackspace,
}: {
  options: ComboOption[];
  onPick: (value: string, created: boolean) => void;
  /** The label of the "create" option for the typed text; without it, only options can be picked. */
  create?: (text: string) => string;
  placeholder?: string;
  label: string;
  className?: string;
  inputClassName?: string;
  /** Backspace in the empty field, e.g. to remove the last chip. */
  onBackspace?: () => void;
}) {
  const id = useId();
  // Uncontrolled: a controlled value written back by React dropped the first keystroke after a pick.
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const query = text.trim().toLowerCase();
  const matches = options
    .filter((o) => o.label.toLowerCase().includes(query))
    .sort((a, b) => Number(b.label.toLowerCase().startsWith(query)) - Number(a.label.toLowerCase().startsWith(query)))
    .slice(0, 8);
  const creates = !!create && !!text.trim() && !options.some((o) => o.label.toLowerCase() === query);
  const items: (ComboOption & { created: boolean })[] = [
    ...matches.map((o) => ({ ...o, created: false })),
    ...(creates ? [{ value: text.trim(), label: create(text.trim()), created: true, icon: <Plus className="size-3.5 text-muted-foreground" /> }] : []),
  ];
  const shown = open && items.length > 0;
  const pick = (i: number) => {
    const item = items[i];
    if (!item) return;
    onPick(item.value, item.created);
    if (input.current) input.current.value = "";
    setText("");
    setActive(0);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const n = items.length || 1;
      setActive((i) => (i + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    } else if (e.key === "Enter") {
      // Never submits the surrounding form: Enter picks.
      e.preventDefault();
      pick(active);
    } else if (e.key === "Backspace" && !text) {
      onBackspace?.();
    } else if (e.key === "Escape" && shown) {
      e.stopPropagation();
      setOpen(false);
    }
  };
  return (
    <Popover.Root open={shown}>
      <Popover.Anchor className={cn("min-w-0", className)}>
        <input
          role="combobox"
          aria-label={label}
          aria-expanded={shown}
          aria-controls={`${id}-options`}
          aria-activedescendant={shown ? `${id}-${active}` : undefined}
          aria-autocomplete="list"
          placeholder={placeholder}
          ref={input}
          maxLength={200}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className={cn("h-8 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground", inputClassName)}
        />
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="z-50 max-h-72 min-w-56 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <ul id={`${id}-options`} role="listbox" aria-label={label}>
            {items.map((item, i) => (
              <li
                key={`${item.created}-${item.value}`}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                // Keeps the input focused, so the list stays open for the next pick.
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(i)}
                className={cn("flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm active:bg-[color-mix(in_oklab,var(--accent),var(--foreground)_10%)] pointer-coarse:min-h-11", i === active && "bg-accent text-accent-foreground")}
              >
                {item.icon}
                <span className="flex-1 truncate">{item.label}</span>
                {item.hint && <span className="text-xs text-muted-foreground">{item.hint}</span>}
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
