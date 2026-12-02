import { ListFilterIcon, XIcon } from "lucide-react";
import { cn } from "cn";
import { HoverCard } from "radix-ui";
import type { ReactNode } from "react";
import { Button } from "./button.js";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";

/** The colors a tag can take. Order matters to apps that derive a tag's color from a hash of its name. */
export const tagColors = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
  "gray",
] as const;

// Written out whole so Tailwind finds every class.
const chips: Record<string, string> = {
  red: "bg-red-500/12 text-red-700 ring-red-500/25 dark:text-red-300",
  orange: "bg-orange-500/12 text-orange-700 ring-orange-500/25 dark:text-orange-300",
  amber: "bg-amber-500/12 text-amber-700 ring-amber-500/25 dark:text-amber-300",
  yellow: "bg-yellow-500/15 text-yellow-800 ring-yellow-500/30 dark:text-yellow-300",
  lime: "bg-lime-500/15 text-lime-800 ring-lime-500/30 dark:text-lime-300",
  green: "bg-green-500/12 text-green-700 ring-green-500/25 dark:text-green-300",
  emerald: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300",
  teal: "bg-teal-500/12 text-teal-700 ring-teal-500/25 dark:text-teal-300",
  cyan: "bg-cyan-500/12 text-cyan-700 ring-cyan-500/25 dark:text-cyan-300",
  sky: "bg-sky-500/12 text-sky-700 ring-sky-500/25 dark:text-sky-300",
  blue: "bg-blue-500/12 text-blue-700 ring-blue-500/25 dark:text-blue-300",
  indigo: "bg-indigo-500/12 text-indigo-700 ring-indigo-500/25 dark:text-indigo-300",
  violet: "bg-violet-500/12 text-violet-700 ring-violet-500/25 dark:text-violet-300",
  purple: "bg-purple-500/12 text-purple-700 ring-purple-500/25 dark:text-purple-300",
  fuchsia: "bg-fuchsia-500/12 text-fuchsia-700 ring-fuchsia-500/25 dark:text-fuchsia-300",
  pink: "bg-pink-500/12 text-pink-700 ring-pink-500/25 dark:text-pink-300",
  rose: "bg-rose-500/12 text-rose-700 ring-rose-500/25 dark:text-rose-300",
  gray: "bg-zinc-500/12 text-zinc-700 ring-zinc-500/25 dark:text-zinc-300",
};

const dots: Record<string, string> = {
  red: "bg-red-500",
  orange: "bg-orange-500",
  amber: "bg-amber-500",
  yellow: "bg-yellow-400",
  lime: "bg-lime-500",
  green: "bg-green-500",
  emerald: "bg-emerald-500",
  teal: "bg-teal-500",
  cyan: "bg-cyan-500",
  sky: "bg-sky-500",
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
  purple: "bg-purple-500",
  fuchsia: "bg-fuchsia-500",
  pink: "bg-pink-500",
  rose: "bg-rose-500",
  gray: "bg-zinc-500",
};

/** A chip's background, text and ring for one of `tagColors`; gray for anything else. */
export const tagChipClass = (color: string) => chips[color] ?? chips.gray;
/** A solid dot of one of `tagColors`; gray for anything else. */
export const tagDotClass = (color: string) => dots[color] ?? dots.gray;

export function TagChip({ name, color, className, children }: { name: string; color: string; className?: string; children?: ReactNode }) {
  return (
    <span className={cn("inline-flex max-w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset", tagChipClass(color), className)}>
      <span className="truncate">{name}</span>
      {children}
    </span>
  );
}

/** An item's tags, read-only. With max, one line: the rest folds into a +N chip that shows them on hover. */
export function TagChips({ tags, colorOf, max, className }: { tags?: string[]; colorOf: (tag: string) => string; max?: number; className?: string }) {
  if (!tags?.length) return null;
  const rest = max === undefined ? [] : tags.slice(max);
  return (
    <div className={cn("flex gap-1", max === undefined ? "flex-wrap" : "flex-nowrap", className)}>
      {tags.slice(0, max).map((t) => (
        <TagChip key={t} name={t} color={colorOf(t)} />
      ))}
      {rest.length > 0 && (
        <HoverCard.Root openDelay={200} closeDelay={100}>
          <HoverCard.Trigger asChild>
            <span aria-label={`Also ${rest.join(", ")}`} className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
              +{rest.length}
            </span>
          </HoverCard.Trigger>
          <HoverCard.Portal>
            <HoverCard.Content
              sideOffset={4}
              className="z-50 flex max-w-xs flex-wrap gap-1 rounded-md border bg-popover p-2 shadow-md"
              onClick={(e) => e.stopPropagation()}
            >
              {rest.map((t) => (
                <TagChip key={t} name={t} color={colorOf(t)} />
              ))}
            </HoverCard.Content>
          </HoverCard.Portal>
        </HoverCard.Root>
      )}
    </div>
  );
}

/**
 * Narrows a list to the items carrying every picked tag: a menu of the tags
 * its items carry, with how many do; its trigger counts the picked ones.
 */
export function TagFilter({
  items,
  selected,
  onSelectedChange,
  colorOf,
}: {
  /** Each item's tags. */
  items: (string[] | undefined)[];
  selected: string[];
  onSelectedChange: (tags: string[]) => void;
  colorOf: (tag: string) => string;
}) {
  const counts = new Map<string, number>();
  for (const t of items.flat()) if (t) counts.set(t, (counts.get(t) ?? 0) + 1);
  // A tag picked from a link stays listed, to be cleared.
  const names = [...new Set([...counts.keys(), ...selected])].sort();
  if (names.length === 0) return null;
  const toggle = (t: string) => onSelectedChange(selected.includes(t) ? selected.filter((s) => s !== t) : [...selected, t]);
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <ListFilterIcon data-icon="inline-start" />
            Tags
            {selected.length > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">{selected.length}</span>}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-h-80 w-56">
          <DropdownMenuLabel>Show what carries every tag</DropdownMenuLabel>
          {names.map((t) => (
            <DropdownMenuCheckboxItem key={t} checked={selected.includes(t)} onSelect={(e) => e.preventDefault()} onCheckedChange={() => toggle(t)}>
              <span className={cn("size-2 shrink-0 rounded-full", tagDotClass(colorOf(t)))} />
              <span className="flex-1 truncate">{t}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{counts.get(t) ?? 0}</span>
            </DropdownMenuCheckboxItem>
          ))}
          {selected.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => onSelectedChange([])}>
                <XIcon />
                Clear
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
