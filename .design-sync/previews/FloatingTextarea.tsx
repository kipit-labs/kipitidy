import { FloatingTextarea } from 'kipitidy';

export const Empty = () => <FloatingTextarea className="w-80" label="Description" />;
export const Filled = () => (
  <FloatingTextarea className="w-80" label="Description" defaultValue="Nightly job that prunes old backups and reports the space it freed." />
);
export const WithError = () => <FloatingTextarea className="w-80" label="Notes" defaultValue="x" error="Write at least 10 characters." />;
