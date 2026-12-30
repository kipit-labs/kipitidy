import { Button, FileGrid, FileTile } from 'kipitidy';
import { EllipsisVertical, FileText, Film, Folder } from 'lucide-react';

const more = <Button variant="ghost" size="icon-sm" aria-label="Actions"><EllipsisVertical /></Button>;
export const FoldersAndFiles = () => (
  <div className="w-96">
    <FileGrid aria-label="Files">
      <FileTile link={<a href="#" />} icon={<Folder />} name="Holidays 2026" meta="4 files" actions={more} />
      <FileTile link={<a href="#" />} icon={<Folder />} name="Clients" meta="1 file" actions={more} />
      <FileTile preview={<><Film />MKV</>} name="Wedding, full ceremony 4K" meta="12.9 GB" actions={more} />
      <FileTile link={<a href="#" />} preview={<><FileText />PDF</>} name="Home insurance certificate for the flat" meta="3 Sept 2026" />
    </FileGrid>
  </div>
);
