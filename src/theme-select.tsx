import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Segmented, SegmentedItem } from "./segmented.js";

const themes = [
  { value: "light", icon: SunIcon },
  { value: "dark", icon: MoonIcon },
  { value: "system", icon: MonitorIcon },
] as const;

const english = { theme: "Theme", light: "Light", dark: "Dark", system: "System" };

/** Light, dark or as the device is set, through next-themes: needs the app's `ThemeProvider` above it. */
export function ThemeSelect({
  size,
  labels,
  className,
}: {
  size?: "default" | "sm";
  /** The choice's accessible name (`theme`) and its three options, in the app's language. */
  labels?: Partial<typeof english>;
  className?: string;
}) {
  const words = { ...english, ...labels };
  const { theme, setTheme } = useTheme();
  return (
    <Segmented value={theme ?? "system"} onValueChange={setTheme} size={size} aria-label={words.theme} className={className}>
      {themes.map(({ value, icon: Icon }) => (
        <SegmentedItem key={value} value={value}>
          <Icon />
          {words[value]}
        </SegmentedItem>
      ))}
    </Segmented>
  );
}
