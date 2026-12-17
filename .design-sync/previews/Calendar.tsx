import { Calendar } from 'kipitidy';

const day = new Date(2026, 4, 14);
export const Single = () => <Calendar mode="single" selected={day} defaultMonth={day} />;
export const Range = () => (
  <Calendar mode="range" selected={{ from: day, to: new Date(2026, 4, 19) }} defaultMonth={day} />
);
