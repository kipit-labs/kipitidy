import { Sidebar, SidebarContent, SidebarFold, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from 'kipitidy';
import { Users } from 'lucide-react';

export const Default = () => (
  <SidebarProvider>
    <Sidebar>
      <SidebarContent>
        <SidebarFold label="Access" active>
          <SidebarMenu><SidebarMenuItem><SidebarMenuButton isActive><Users />Users</SidebarMenuButton></SidebarMenuItem></SidebarMenu>
        </SidebarFold>
        <SidebarFold label="System" active={false}><SidebarMenu /></SidebarFold>
      </SidebarContent>
    </Sidebar>
  </SidebarProvider>
);
