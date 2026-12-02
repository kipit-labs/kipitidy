import { FloatingInput, SaveBar, SaveBarHost } from 'kipitidy';
import { useState } from 'react';

export const Dirty = () => {
  const [name, setName] = useState('kipit world, renamed');
  return (
    <div className="flex h-56 w-[36rem] flex-col rounded-lg border">
      <SaveBarHost>
        <form id="project" className="p-4" onSubmit={(e) => e.preventDefault()}>
          <FloatingInput label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        </form>
        <SaveBar form="project" dirty={name !== 'kipit world'} saving={false} onReset={() => setName('kipit world')} />
      </SaveBarHost>
    </div>
  );
};
