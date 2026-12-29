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

export const Several = () => {
  const [name, setName] = useState('kipit world, renamed');
  const [domain, setDomain] = useState('kipit.example');
  return (
    <div className="flex h-56 w-[36rem] flex-col rounded-lg border">
      <SaveBarHost>
        <form id="several-name" className="p-4 pb-0" onSubmit={(e) => e.preventDefault()}>
          <FloatingInput label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        </form>
        <form id="several-domain" className="p-4" onSubmit={(e) => e.preventDefault()}>
          <FloatingInput label="Domain" value={domain} onChange={(e) => setDomain(e.target.value)} />
        </form>
        <SaveBar form="several-name" dirty={name !== 'kipit world'} saving={false} onReset={() => setName('kipit world')} />
        <SaveBar form="several-domain" dirty={domain !== ''} saving={false} onReset={() => setDomain('')} />
      </SaveBarHost>
    </div>
  );
};
