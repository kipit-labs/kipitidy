import { Critter } from 'kipitidy';

export const Default = () => (
  <div className="flex items-center gap-4">
    {['ana', 'tom', 'lucie', 'max', 'nora'].map((id) => (
      <div key={id} className="size-12"><Critter id={id} title={id} /></div>
    ))}
  </div>
);
export const Small = () => (
  <div className="flex items-center gap-2">
    {['ana', 'tom', 'lucie', 'max', 'nora'].map((id) => (
      <div key={id} className="size-6"><Critter id={id} title={id} /></div>
    ))}
  </div>
);
