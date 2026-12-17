import { DateField, DateRangeField } from 'kipitidy';

export const Empty = () => <DateField className="w-72" label="Start date" />;
export const Filled = () => <DateField className="w-72" label="Start date" defaultValue="2026-05-14" />;
export const Small = () => <DateField className="w-56" size="sm" label="Due" defaultValue="2026-05-14" />;
export const Range = () => (
  <div className="w-72">
    <DateRangeField label="Period" fromName="from" toName="to" />
  </div>
);
