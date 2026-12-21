import { AppShell, DropdownMenuItem, SidebarBrand, SidebarUser } from 'kipitidy';
import { FolderKanban, LogOut, Server, UserRound } from 'lucide-react';

const nav = [{ items: [{ href: '#', label: 'Projects', icon: FolderKanban, active: true }] }];
export const Default = () => (
  <AppShell
    nav={nav}
    header={<SidebarBrand logo={<Server />} name="homelab" version="1.4.0" />}
    footer={
      <SidebarUser person={{ id: 'jane', name: 'Jane' }} detail="jane@example.com" label="Jane, account menu">
        <DropdownMenuItem><UserRound />Account</DropdownMenuItem>
        <DropdownMenuItem><LogOut />Sign out</DropdownMenuItem>
      </SidebarUser>
    }
    className="p-6"
  >
    <h1 className="text-xl font-semibold">Projects</h1>
  </AppShell>
);
