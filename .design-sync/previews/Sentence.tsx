import { Cloud, HardDrive } from 'lucide-react';
import { Sentence, SentenceInput, SentenceSelect } from 'kipitidy';

const every = [{ value: 'day', label: 'day' }, { value: 'week', label: 'week' }, { value: 'month', label: 'month' }];
const icon = (svg: React.ReactNode, name: string) => <span className="flex items-center gap-1.5 [&>svg]:size-4 [&>svg]:shrink-0">{svg}{name}</span>;
const storages = [{ value: 'disk', label: icon(<HardDrive />, 'Local disk') }, { value: 's3', label: icon(<Cloud />, 'S3') }];

export const Numbers = () => (
  <Sentence description="Leave empty to keep everything." className="max-w-md">
    The partner gets <SentenceInput type="number" step="any" min={0} max={100} suffix="%" aria-label="Partner's share (%)" defaultValue={70} /> of the
    revenue, and at least <SentenceInput inputMode="decimal" suffix="€" aria-label="Minimum (€)" defaultValue="300.00" /> per month.
  </Sentence>
);
export const WithSelect = () => (
  <Sentence>
    Back up every <SentenceSelect aria-label="Frequency" options={every} defaultValue="week" /> and keep the
    last <SentenceInput type="number" min={1} suffix="copies" aria-label="Copies kept" defaultValue={7} />.
  </Sentence>
);
export const WithIcon = () => (
  <Sentence>
    Back up to <SentenceSelect aria-label="Storage" options={storages} defaultValue="disk" /> every <SentenceSelect aria-label="Frequency" options={every} defaultValue="day" />.
  </Sentence>
);
export const Empty = () => (
  <Sentence>Stop after <SentenceInput type="number" min={1} suffix="failures" aria-label="Failures" /> in a row.</Sentence>
);
export const Invalid = () => (
  <Sentence description="Leave empty to keep everything." className="pb-6">
    The partner gets <SentenceInput type="number" max={100} suffix="%" aria-label="Partner's share (%)" error="100% at most." autoFocus defaultValue={140} /> of the revenue.
  </Sentence>
);
export const Disabled = () => (
  <Sentence>Back up every <SentenceSelect aria-label="Frequency" options={every} defaultValue="day" disabled />.</Sentence>
);
