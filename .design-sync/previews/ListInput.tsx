import { ListInput } from 'kipitidy';
import { useState } from 'react';

export const Default = () => {
  const [v, setV] = useState(['https://app.example.com/callback']);
  return (
    <ListInput
      className="w-96"
      label="Redirect URIs"
      itemLabel={(i) => `Redirect URI ${i + 1}`}
      description="Where the app may be sent back after signing in."
      type="url"
      values={v}
      onChange={setV}
    />
  );
};
export const Empty = () => {
  const [v, setV] = useState<string[]>([]);
  return <ListInput className="w-96" label="Domains" values={v} onChange={setV} />;
};
