import { Badge } from 'kipitidy';

export const Variants = () => (
  <div className="flex flex-wrap gap-2">
    <Badge>Default</Badge>
    <Badge variant="secondary">Secondary</Badge>
    <Badge variant="success">Healthy</Badge>
    <Badge variant="warning">Degraded</Badge>
    <Badge variant="destructive">Down</Badge>
    <Badge variant="outline">Draft</Badge>
  </div>
);
