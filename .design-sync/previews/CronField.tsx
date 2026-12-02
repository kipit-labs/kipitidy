import { CronField } from 'kipitidy';
import { useState } from 'react';

const presets: [string, string][] = [
  ['0 * * * *', 'Every hour'],
  ['0 3 * * *', 'Daily at 03:00'],
  ['0 3 * * 0', 'Weekly, Sunday 03:00'],
];

export const Preset = () => {
  const [v, setV] = useState('0 3 * * *');
  return <div className="grid w-96 gap-3"><CronField value={v} onChange={setV} presets={presets} /></div>;
};
export const Custom = () => {
  const [v, setV] = useState('30 2 * * 1-5');
  return <div className="grid w-96 gap-3"><CronField value={v} onChange={setV} presets={presets} /></div>;
};
