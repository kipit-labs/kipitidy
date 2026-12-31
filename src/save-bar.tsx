import { CircleDotIcon } from "lucide-react";
import { cn } from "cn";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "./button.js";

type Form = { dirty: boolean; saving: boolean; label: string; onReset: () => void };

const HostContext = createContext<((id: string, form: Form | null) => void) | null>(null);
const UnsavedContext = createContext(false);

/** Told whether each save bar's form has unsaved changes, e.g. to mark the tab holding it. */
export const DirtyContext = createContext<((form: string, dirty: boolean) => void) | null>(null);

/** Whether a form of the page has unsaved changes, under a `SaveBarHost`: ask before leaving, or before acting on what is saved. */
export const useUnsaved = () => useContext(UnsavedContext);

/**
 * Where the save bar floats: stuck to the bottom of the scrolling content, so
 * it stays centered on it. There is one for the page: with several forms dirty,
 * it saves or resets them all.
 */
export function SaveBarHost({ children }: { children: ReactNode }) {
  const [forms, setForms] = useState<ReadonlyMap<string, Form>>(new Map());
  const register = useCallback(
    (id: string, form: Form | null) =>
      setForms((all) => {
        if (!form && !all.has(id)) return all;
        const next = new Map(all);
        if (form) next.set(id, form);
        else next.delete(id);
        return next;
      }),
    [],
  );
  const dirty = useMemo(() => [...forms].filter(([, f]) => f.dirty), [forms]);
  return (
    <HostContext.Provider value={register}>
      <UnsavedContext.Provider value={dirty.length > 0}>{children}</UnsavedContext.Provider>
      <div className="pointer-events-none sticky bottom-0 z-30 mt-auto">
        <Bar forms={forms} dirty={dirty} />
      </div>
    </HostContext.Provider>
  );
}

const submit = (id: string) => {
  const form = document.getElementById(id);
  if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return false;
  form.requestSubmit();
  return true;
};

function Bar({ forms, dirty }: { forms: ReadonlyMap<string, Form>; dirty: [string, Form][] }) {
  // The forms still to save, the one being saved first: one at a time, since they may write the same thing.
  const queue = useRef<string[]>([]);
  const wasSaving = useRef(false);
  const savedAt = useRef(0);
  const save = (ids: string[]) => {
    // Counts as saved from here on: a save can end before a render ever shows it saving.
    savedAt.current = Date.now();
    queue.current = ids.length && submit(ids[0]) ? ids : [];
  };
  const saving = [...forms.values()].some((f) => f.saving);

  useEffect(() => {
    if (wasSaving.current && !saving) savedAt.current = Date.now();
    wasSaving.current = saving;
    const [current, ...rest] = queue.current;
    if (!current || saving || forms.get(current)?.dirty) return;
    // A form gets clean a render or two after its save. Later, that save failed and the edit was undone by hand.
    const saved = Date.now() - savedAt.current < 1000;
    save(saved ? rest : []);
  }, [forms, saving]);

  // Kept mounted, as it was, after the last form gets clean, until the exit animation ends.
  const visible = dirty.length > 0 || saving;
  const [shown, setShown] = useState(visible);
  const last = useRef({ count: 0, label: "" });
  if (dirty.length) last.current = { count: dirty.length, label: dirty.length > 1 ? "Save all" : dirty[0][1].label };
  useEffect(() => {
    if (visible) setShown(true);
  }, [visible]);
  if (!shown) return null;

  const { count, label } = last.current;
  return (
    <div className="flex flex-col items-center px-4 pb-4">
      <div
        role="region"
        aria-label="Unsaved changes"
        onAnimationEnd={() => !visible && setShown(false)}
        className={cn(
          "pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-xl border bg-popover/95 py-2 pr-2 pl-4 text-sm text-popover-foreground shadow-lg backdrop-blur duration-200",
          visible
            ? "animate-in fade-in-0 slide-in-from-bottom-4"
            : "pointer-events-none animate-out fill-mode-forwards fade-out-0 slide-out-to-bottom-4",
        )}
      >
        <CircleDotIcon className="size-4 shrink-0 text-amber-500" />
        <span className="flex-1 truncate">{count > 1 ? `${count} unsaved changes` : "Unsaved changes"}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={saving}
          onClick={() => {
            queue.current = [];
            for (const [, f] of dirty) f.onReset();
          }}
        >
          Reset
        </Button>
        <Button
          type="button"
          size="sm"
          loading={saving}
          onClick={() => save(dirty.map(([id]) => id))}
        >
          {label}
        </Button>
      </div>
    </div>
  );
}

/**
 * Puts its form in the page's save bar while it has unsaved changes. The bar
 * sits outside the form's DOM and reaches it by id (native validation still
 * runs). Needs a `SaveBarHost` above it.
 */
export function SaveBar({
  form,
  dirty,
  saving,
  onReset,
  label = "Save",
}: {
  form: string;
  dirty: boolean;
  saving: boolean;
  onReset: () => void;
  /** The save button's, when it is the only form to save. */
  label?: string;
}) {
  const register = useContext(HostContext);
  const report = useContext(DirtyContext);
  useEffect(() => {
    report?.(form, dirty);
    return () => report?.(form, false);
  }, [report, form, dirty]);
  const reset = useRef(onReset);
  useEffect(() => {
    reset.current = onReset;
  });
  useEffect(() => {
    register?.(form, dirty || saving ? { dirty, saving, label, onReset: () => reset.current() } : null);
  }, [register, form, dirty, saving, label]);
  useEffect(() => () => register?.(form, null), [register, form]);
  return null;
}
