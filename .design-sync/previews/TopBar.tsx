import { Button, PageBody, SidebarProvider, TopBar } from 'kipitidy';
import { Plus, Settings } from 'lucide-react';

export const Default = () => (
  <SidebarProvider className="min-h-0 w-[40rem] flex-col">
    <TopBar
      crumbs={[{ label: 'Projects', link: <a href="#" /> }, { label: 'homelab' }]}
      actions={<><Button variant="outline" size="icon" aria-label="Settings"><Settings /></Button><Button><Plus /> Add</Button></>}
    />
    <PageBody>
      <p className="text-sm text-muted-foreground">The page's content.</p>
    </PageBody>
  </SidebarProvider>
);
