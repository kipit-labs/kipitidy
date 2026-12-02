import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Segmented, SegmentedItem } from "./segmented.js";

const themes = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
];

/** Light, dark or as the device is set, through next-themes: needs the app's `ThemeProvider` above it. */
export function ThemeSelect({ size, className }: { size?: "default" | "sm"; className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <Segmented value={theme ?? "system"} onValueChange={setTheme} size={size} aria-label="Theme" className={className}>
      {themes.map(({ value, label, icon: Icon }) => (
        <SegmentedItem key={value} value={value}>
          <Icon />
          {label}
        </SegmentedItem>
      ))}
    </Segmented>
  );
}
