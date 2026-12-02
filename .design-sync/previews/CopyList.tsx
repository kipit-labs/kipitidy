import { CopyList } from 'kipitidy';

export const Default = () => (
  <div className="w-96">
    <CopyList rows={[['Host', 'shop-db.internal'], ['Port', '5432'], ['User', 'shop']]} />
  </div>
);
