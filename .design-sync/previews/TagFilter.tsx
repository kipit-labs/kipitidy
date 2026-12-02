import { TagFilter } from 'kipitidy';
import { useState } from 'react';

const colors: Record<string, string> = { prod: 'red', api: 'sky', billing: 'emerald' };
const colorOf = (t: string) => colors[t] ?? 'gray';

export const Default = () => {
  const [selected, setSelected] = useState(['prod']);
  return <TagFilter items={[['prod', 'api'], ['prod'], ['billing'], undefined]} selected={selected} onSelectedChange={setSelected} colorOf={colorOf} />;
};
