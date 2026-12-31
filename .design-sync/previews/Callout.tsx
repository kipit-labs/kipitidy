import { Callout } from 'kipitidy';
import { Info, PowerOff, TriangleAlert } from 'lucide-react';

export const Tones = () => (
  <div className="w-96 space-y-3">
    <Callout tone="danger" icon={PowerOff} title="Goes offline"><p className="px-3 py-2.5">acme / api</p></Callout>
    <Callout tone="warning" icon={TriangleAlert} title="1 service needs it"><p className="px-3 py-2.5">acme / web</p></Callout>
    <Callout icon={Info} title="What this update does"><p className="px-3 py-2.5">Nothing to plan for.</p></Callout>
  </div>
);
