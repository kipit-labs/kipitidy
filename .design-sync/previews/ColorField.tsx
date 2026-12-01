import { ColorField } from 'kipitidy';
import { useState } from 'react';

export const Default = () => {
  const [v, setV] = useState('#059669');
  return <ColorField className="w-80" label="Accent" description="Buttons and focus rings." emptyLabel="The app's own" value={v} onChange={setV} />;
};
export const Empty = () => {
  const [v, setV] = useState('');
  return <ColorField className="w-80" label="Accent in dark mode" emptyLabel="Same as light" value={v} onChange={setV} />;
};
export const Invalid = () => {
  const [v, setV] = useState('#12');
  return <ColorField className="w-80" label="Tint" emptyLabel="Neutral grey" value={v} onChange={setV} />;
};
