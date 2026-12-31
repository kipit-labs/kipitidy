import { SideTabs, TabsContent } from 'kipitidy';
import { Hash, Link, Settings, Users } from 'lucide-react';

const groups = [
  { tabs: [{ value: 'general', label: 'General', icon: Settings }, { value: 'channels', label: 'Channels', icon: Hash }] },
  { title: 'People', tabs: [{ value: 'members', label: 'Members', icon: Users }, { value: 'invites', label: 'Invites', icon: Link }] },
];
export const Default = () => (
  <SideTabs label="Settings" groups={groups} value="members" onValueChange={() => {}}>
    <TabsContent value="members">Five people.</TabsContent>
  </SideTabs>
);
export const Folded = () => (
  <SideTabs label="Settings" groups={groups} value="members" onValueChange={() => {}} foldKey="preview-menu" startFolded>
    <TabsContent value="members">Five people.</TabsContent>
  </SideTabs>
);
