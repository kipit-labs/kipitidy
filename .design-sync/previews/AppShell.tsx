import { AppShell } from 'kipitidy';
import { Database, FolderKanban, Server, Settings } from 'lucide-react';

const nav = [
  { label: 'Workspace', items: [
    { href: '#', label: 'Projects', icon: FolderKanban, active: true, badge: 12 },
    { href: '#servers', label: 'Servers', icon: Server },
    { href: '#databases', label: 'Databases', icon: Database },
  ] },
  { label: 'Admin', fold: true, items: [{ href: '#settings', label: 'Settings', icon: Settings, tab: false }] },
];
export const Default = () => (
  <AppShell nav={nav} header={<span className="px-2 pt-1 font-display text-lg font-bold">acme</span>} footer={<span className="px-2 text-sm">jane@example.com</span>} className="p-6">
    <h1 className="text-xl font-semibold">Projects</h1>
    <p className="mt-1 text-sm text-muted-foreground">Sidebar from md, a bottom tab bar below.</p>
  </AppShell>
);
