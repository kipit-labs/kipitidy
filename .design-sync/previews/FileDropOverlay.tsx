import { FileDropOverlay } from 'kipitidy';

export const Area = () => (
  <FileDropOverlay className="w-96 rounded-xl border p-6" title="Drop to upload" hint="Shows while files are dragged over" onFiles={() => {}}>
    <p className="text-sm text-muted-foreground">Drag a file over this card.</p>
  </FileDropOverlay>
);
