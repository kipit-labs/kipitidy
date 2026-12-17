import { Combobox } from 'kipitidy';

const options = [
  { value: 'api', label: 'Billing API' },
  { value: 'web', label: 'Web front', hint: '3 services' },
  { value: 'worker', label: 'Queue worker' },
];
export const Default = () => (
  <div className="w-72 rounded-lg border px-3">
    <Combobox label="Add a project" placeholder="Add a project…" options={options} onPick={() => {}} create={(text) => `Create "${text}"`} />
  </div>
);
