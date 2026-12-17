import { TimeField, TimesField } from 'kipitidy';

export const Empty = () => (
  <div className="w-56">
    <TimeField label="Starts at" />
  </div>
);
export const Filled = () => (
  <div className="w-56">
    <TimeField label="Starts at" defaultValue="18:30" description="Local time." />
  </div>
);
export const Several = () => (
  <div className="w-72">
    <TimesField label="Add a time" name="times" defaultValue={['09:00', '14:30']} />
  </div>
);
