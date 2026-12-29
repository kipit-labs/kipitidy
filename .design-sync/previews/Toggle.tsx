import { Bold, Button, Repeat, Toggle } from 'kipitidy';

export const Default = () => (
  <div className="flex items-center gap-2">
    <Toggle aria-label="Loop"><Repeat /></Toggle>
    <Toggle defaultPressed aria-label="Bold"><Bold /></Toggle>
    <Toggle variant="outline">Follow</Toggle>
  </div>
);
export const BesideButtons = () => (
  <div className="flex items-center gap-2">
    <Toggle variant="outline" size="icon" aria-label="Loop"><Repeat /></Toggle>
    <Toggle variant="outline" size="icon" defaultPressed aria-label="Bold"><Bold /></Toggle>
    <Button variant="outline">Export</Button>
  </div>
);
