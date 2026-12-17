import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from 'kipitidy';
import { Copy, Pencil, Trash2 } from 'lucide-react';

export const Default = () => (
  <ContextMenu>
    <ContextMenuTrigger className="flex h-32 w-72 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
      Right-click here
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuLabel>Billing API</ContextMenuLabel>
      <ContextMenuItem><Pencil />Rename<ContextMenuShortcut>R</ContextMenuShortcut></ContextMenuItem>
      <ContextMenuItem><Copy />Duplicate</ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem variant="destructive"><Trash2 />Delete</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
