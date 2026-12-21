import { AppShell, DropdownMenuItem, SidebarBrand, SidebarSwitcher } from 'kipitidy';
import { Database, FolderKanban, Home, Plus, Server } from 'lucide-react';

const nav = [{ items: [
  { href: '#', label: 'Projects', icon: FolderKanban, active: true },
  { href: '#databases', label: 'Databases', icon: Database },
] }];
export const Default = () => (
  <AppShell
    nav={nav}
    header={
      <>
        <SidebarBrand logo={<Server />} name="homelab" version="1.4.0" />
        <SidebarSwitcher icon={Home} name="Home" label="Workspace: Home. Switch workspace">
          <DropdownMenuItem><Home />Home</DropdownMenuItem>
          <DropdownMenuItem><Plus />New workspace</DropdownMenuItem>
        </SidebarSwitcher>
      </>
    }
    className="p-6"
  >
    <h1 className="text-xl font-semibold">Projects</h1>
  </AppShell>
);
