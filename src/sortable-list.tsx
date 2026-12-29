import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { GripVerticalIcon } from "lucide-react"
import { cn } from "cn"

/** What screen readers hear while a row moves, in the app's language. Positions count from 1. */
type SortableMessages = {
  /** Said when the focus reaches a handle. */
  instructions: string
  picked: (name: string, position: number, total: number) => string
  moved: (name: string, position: number, total: number) => string
  dropped: (name: string, position: number, total: number) => string
  cancelled: (name: string) => string
}

const english: SortableMessages = {
  instructions: "To move it, press Space, then the arrow keys; Space again to drop it, Escape to cancel.",
  picked: (name, p, n) => `Picked up ${name}, position ${p} of ${n}.`,
  moved: (name, p, n) => `${name} moved to position ${p} of ${n}.`,
  dropped: (name, p, n) => `${name} dropped at position ${p} of ${n}.`,
  cancelled: (name) => `Moving ${name} cancelled.`,
}

type SortableListProps<T> = {
  items: T[]
  getId: (item: T) => string
  /** The item's name, for its handle and what screen readers hear. */
  itemLabel: (item: T) => string
  /** Called once a row is dropped somewhere else, with every id in the new order. */
  onReorder: (ids: string[]) => void
  /** A row's content; `handle` is its drag handle, to place where the row wants it. */
  renderItem: (item: T, handle: React.ReactNode) => React.ReactNode
  /** The list's accessible name. */
  label?: string
  /** The handle's accessible name. */
  handleLabel?: (name: string) => string
  messages?: Partial<SortableMessages>
  disabled?: boolean
  className?: string
  itemClassName?: string
}

/**
 * A list reordered by dragging each row's handle, with a mouse or a finger, or from the keyboard (Space, the arrows,
 * Space). Rows stay where they were dropped while the app saves the order from `onReorder`.
 */
function SortableList<T>({
  items,
  getId,
  itemLabel,
  onReorder,
  renderItem,
  label,
  handleLabel = (name) => `Move ${name}`,
  messages,
  disabled,
  className,
  itemClassName,
}: SortableListProps<T>) {
  const m = { ...english, ...messages }
  const ids = items.map(getId)
  // The order just dropped, shown until items catch up with it (or change otherwise).
  const [dropped, setDropped] = React.useState<string[] | null>(null)
  const shown = dropped && dropped.length === ids.length && dropped.every((id) => ids.includes(id)) ? dropped : ids
  React.useEffect(() => setDropped(null), [ids.join("\n")])
  const byId = new Map(items.map((item) => [getId(item), item]))
  const name = (id: UniqueIdentifier) => {
    const item = byId.get(String(id))
    return item === undefined ? "" : itemLabel(item)
  }
  const at = (id?: UniqueIdentifier) => shown.indexOf(String(id)) + 1

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  const announcements: Announcements = {
    onDragStart: ({ active }) => m.picked(name(active.id), at(active.id), shown.length),
    onDragOver: ({ active, over }) => (over ? m.moved(name(active.id), at(over.id), shown.length) : undefined),
    onDragEnd: ({ active, over }) => (over ? m.dropped(name(active.id), at(over.id), shown.length) : undefined),
    onDragCancel: ({ active }) => m.cancelled(name(active.id)),
  }
  const end = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const next = arrayMove(shown, shown.indexOf(String(active.id)), shown.indexOf(String(over.id)))
    setDropped(next)
    onReorder(next)
  }

  return (
    // One element: dnd-kit leaves hidden texts after the list, which a parent spacing its children would space too.
    <div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={end}
        accessibility={{ announcements, screenReaderInstructions: { draggable: m.instructions } }}
      >
        <SortableContext items={shown} strategy={verticalListSortingStrategy} disabled={disabled}>
          <ul data-slot="sortable-list" aria-label={label} className={className}>
            {shown.map((id) => (
              <Row key={id} id={id} label={handleLabel(name(id))} className={itemClassName} disabled={disabled}>
                {(handle) => renderItem(byId.get(id)!, handle)}
              </Row>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  )
}

function Row({
  id,
  label,
  className,
  disabled,
  children,
}: {
  id: string
  label: string
  className?: string
  disabled?: boolean
  children: (handle: React.ReactNode) => React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id })
  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label={label}
      disabled={disabled}
      data-slot="sortable-handle"
      // touch-none: a finger on the handle drags the row instead of scrolling the page.
      className="touch-target -m-1 grid shrink-0 cursor-grab touch-none place-items-center rounded-md p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50"
    >
      <GripVerticalIcon className="size-4" />
    </button>
  )
  return (
    <li
      ref={setNodeRef}
      data-slot="sortable-item"
      data-dragging={isDragging || undefined}
      // Only the vertical part: a row follows the pointer up and down, never sideways.
      style={{ transform: transform ? `translate3d(0, ${Math.round(transform.y)}px, 0)` : undefined, transition }}
      className={cn("relative bg-card data-dragging:z-10 data-dragging:shadow-lg", className)}
    >
      {children(handle)}
    </li>
  )
}

export { SortableList, type SortableListProps, type SortableMessages }
