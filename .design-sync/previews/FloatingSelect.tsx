import { FloatingSelect } from 'kipitidy';

const options = [
  { value: 'eu', label: 'Europe (Paris)' },
  { value: 'us', label: 'US East (Virginia)' },
];
const noop = () => {};
export const Default = () => <FloatingSelect className="w-80" label="Region" value="eu" onValueChange={noop} options={options} />;
export const WithHelp = () => (
  <FloatingSelect className="w-80" label="Region" value="us" onValueChange={noop} options={options} description="Backups stay in this region." />
);
export const Loading = () => <FloatingSelect className="w-80" label="Region" value="eu" onValueChange={noop} options={options} loading />;
export const Disabled = () => <FloatingSelect className="w-80" label="Region" value="eu" onValueChange={noop} options={options} disabled />;
export const Empty = () => <FloatingSelect className="w-80" label="Region" value="" onValueChange={noop} options={options} />;
export const Small = () => <FloatingSelect className="w-64" size="sm" label="Region" value="eu" onValueChange={noop} options={options} />;
export const Grouped = () => (
  <FloatingSelect
    className="w-80"
    label="Region"
    value="par"
    onValueChange={noop}
    options={[
      { value: 'par', label: 'Paris', group: 'Europe' },
      { value: 'fra', label: 'Frankfurt', group: 'Europe' },
      { value: 'iad', label: 'Virginia', group: 'North America' },
    ]}
  />
);
