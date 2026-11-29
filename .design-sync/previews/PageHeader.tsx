import { Button, PageHeader } from 'kipitidy';
import { Plus } from 'lucide-react';

export const Default = () => (
  <PageHeader
    className="w-[40rem]"
    back={<a href="#">Projects</a>}
    title="Backups"
    description="Daily snapshots of every database, kept for 14 days."
    actions={<><Button variant="outline">Settings</Button><Button><Plus /> Back up now</Button></>}
  />
);
