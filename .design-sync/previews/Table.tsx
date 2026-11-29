import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'kipitidy';

const rows = [
  { name: 'api', image: 'ghcr.io/acme/api:1.4.2', status: 'Running', variant: 'success' },
  { name: 'worker', image: 'ghcr.io/acme/worker:1.4.2', status: 'Restarting', variant: 'warning' },
  { name: 'cron', image: 'ghcr.io/acme/cron:0.9.0', status: 'Stopped', variant: 'secondary' },
] as const;
export const Default = () => (
  <Table className="w-[32rem]">
    <TableHeader>
      <TableRow><TableHead>Service</TableHead><TableHead>Image</TableHead><TableHead>Status</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      {rows.map((r) => (
        <TableRow key={r.name}>
          <TableCell className="font-medium">{r.name}</TableCell>
          <TableCell className="font-mono text-xs">{r.image}</TableCell>
          <TableCell><Badge variant={r.variant}>{r.status}</Badge></TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
