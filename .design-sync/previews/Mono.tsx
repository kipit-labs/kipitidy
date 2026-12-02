import { Mono, withCode } from 'kipitidy';

export const Default = () => (
  <p className="w-96 text-sm">Set <Mono>DATABASE_URL</Mono> before the first deploy.</p>
);
export const WithCode = () => <p className="w-96 text-sm">{withCode('Run `op signin`, then paste the `OP_SESSION` value.')}</p>;
