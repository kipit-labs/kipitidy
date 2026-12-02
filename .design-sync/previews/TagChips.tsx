import { TagChips } from 'kipitidy';

const colors: Record<string, string> = { prod: 'red', api: 'sky', billing: 'emerald', eu: 'violet', legacy: 'gray' };
const colorOf = (t: string) => colors[t] ?? 'gray';

export const Wrapped = () => <TagChips className="w-72" tags={['prod', 'api', 'billing', 'eu', 'legacy']} colorOf={colorOf} />;
export const OneLine = () => <TagChips className="w-72" tags={['prod', 'api', 'billing', 'eu', 'legacy']} max={2} colorOf={colorOf} />;
