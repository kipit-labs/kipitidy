import { Button, Segmented, SegmentedItem, SettingRow, SettingsGroup } from 'kipitidy';

const rows = (
  <>
    <SettingRow label="Name" value="Robin Martin"><Button size="sm" variant="outline">Change</Button></SettingRow>
    <SettingRow label="Backups" value="On" hint="Every night, kept for 14 days."><Button size="sm" variant="outline">Turn off</Button></SettingRow>
    <SettingRow label="Units"><Segmented defaultValue="kg"><SegmentedItem value="kg">kg</SegmentedItem><SegmentedItem value="lb">lb</SegmentedItem></Segmented></SettingRow>
  </>
);

export const Default = () => <SettingsGroup className="w-[40rem]" title="Profile">{rows}</SettingsGroup>;
export const Narrow = () => <SettingsGroup className="w-80" title="Profile" description="What others see of you.">{rows}</SettingsGroup>;
