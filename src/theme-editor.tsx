import { CheckIcon } from "lucide-react"
import { cn } from "cn"

import { sameTheme, themeDefaults, themeDensities, themeFonts, themePresets, themeRadii, type AppTheme } from "./app-theme.js"
import { ColorField } from "./color-field.js"
import { Segmented, SegmentedItem } from "./segmented.js"
import { SettingRow, SettingsGroup } from "./settings-group.js"

const english = {
  presets: "Theme",
  presetsHint: "Start from a look, then adjust it below.",
  preset_own: "Default",
  preset_nord: "Nord",
  preset_solarized: "Solarized",
  preset_forest: "Forest",
  preset_midnight: "Midnight",
  preset_rose: "Rose",
  preset_paper: "Paper",
  preset_terminal: "Terminal",
  colours: "Colours",
  accent: "Accent, light theme",
  accentHint: "Buttons, links and focus rings.",
  accentOwn: "The app's own",
  accentDark: "Accent, dark theme",
  accentDarkHint: "A lighter shade reads better on dark surfaces.",
  accentDarkOwn: "The app's own",
  tint: "Tint",
  tintHint: "Mixed lightly into backgrounds, surfaces and borders.",
  tintOwn: "Neutral grey",
  hex: "Hex",
  pickColour: "Pick a colour",
  hexInvalid: "A colour like #4f46e5.",
  shapeAndType: "Shape and type",
  radius: "Corners",
  radius_none: "Square",
  radius_small: "S",
  radius_medium: "M",
  radius_large: "L",
  radius_full: "Round",
  font: "Font",
  font_geist: "Geist",
  font_system: "System",
  font_serif: "Serif",
  font_mono: "Mono",
  density: "Density",
  density_comfortable: "Comfortable",
  density_compact: "Compact",
}

type ThemeEditorLabels = typeof english

// Readable in their theme: darker ones on white, lighter ones on dark surfaces.
const swatches = {
  accent: ["#4f46e5", "#2563eb", "#0e7490", "#047857", "#b45309", "#e11d48", "#7c3aed"],
  accentDark: ["#818cf8", "#60a5fa", "#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#a78bfa"],
  tint: ["#4c566a", "#1e3a8a", "#0f766e", "#166534", "#a16207", "#be123c", "#6b21a8"],
}
const choices = { radius: themeRadii, font: themeFonts, density: themeDensities }

// The choices go under their name on a small phone, where a longer language would have them cover it.
const stacked =
  "@max-[19.5rem]/settings:grid-cols-1 @max-[19.5rem]/settings:gap-y-2 @max-[19.5rem]/settings:*:col-start-1 @max-[19.5rem]/settings:*:row-start-auto @max-[19.5rem]/settings:*:justify-self-start"

/**
 * Edits an AppTheme: looks to start from, then its colours, corners, font and density. Three SettingsGroups, to put
 * among the page's own. It holds and saves nothing: a colour comes as it is typed, so check `themeReady` before saving.
 */
function ThemeEditor({
  value,
  onChange,
  labels,
  own = { accent: "#171717", accentDark: "#e5e5e5" },
}: {
  value: AppTheme
  onChange: (theme: AppTheme) => void
  /** The words, in the app's language. */
  labels?: Partial<ThemeEditorLabels>
  /** The app's own accents, to draw the look it has without a theme. */
  own?: { accent: string; accentDark: string }
}) {
  const words = { ...english, ...labels }
  const set = (k: keyof AppTheme, v: string) => onChange({ ...value, [k]: v || undefined })
  return (
    <>
      <SettingsGroup title={words.presets} description={words.presetsHint}>
        <div className="grid grid-cols-2 gap-3 @lg/settings:grid-cols-4">
          {themePresets.map(({ id, theme }) => (
            <PresetTile key={id} label={words[`preset_${id}`]} theme={theme} own={own} selected={sameTheme(value, theme)} onClick={() => onChange({ ...theme })} />
          ))}
        </div>
      </SettingsGroup>
      <SettingsGroup title={words.colours}>
        {(["accent", "accentDark", "tint"] as const).map((k) => (
          <ColorField
            key={k}
            // One line where there is room: the name, the swatches, the hex field.
            className="@2xl/settings:grid @2xl/settings:grid-cols-[minmax(0,1fr)_auto_8rem] @2xl/settings:items-center @2xl/settings:gap-x-5 @2xl/settings:space-y-0"
            label={words[k]}
            description={words[`${k}Hint`]}
            emptyLabel={words[`${k}Own`]}
            hexLabel={words.hex}
            pickLabel={words.pickColour}
            invalidMessage={words.hexInvalid}
            swatches={swatches[k]}
            value={value[k] ?? ""}
            onChange={(v) => set(k, v)}
          />
        ))}
      </SettingsGroup>
      <SettingsGroup title={words.shapeAndType}>
        {(["radius", "font", "density"] as const).map((k) => (
          <SettingRow key={k} label={words[k]} className={stacked}>
            <Segmented value={value[k] ?? themeDefaults[k]} onValueChange={(v) => set(k, v === themeDefaults[k] ? "" : v)} aria-label={words[k]}>
              {Object.entries(choices[k]).map(([v, css]) => (
                <SegmentedItem key={v} value={v} style={k === "font" ? { fontFamily: css } : undefined}>
                  {words[`${k}_${v}` as keyof ThemeEditorLabels]}
                </SegmentedItem>
              ))}
            </Segmented>
          </SettingRow>
        ))}
      </SettingsGroup>
    </>
  )
}

/** A look drawn in its own colours, corners and font: the light theme on the left, the dark one on the right. */
function PresetTile({
  label,
  theme,
  own,
  selected,
  onClick,
}: {
  label: string
  theme: AppTheme
  own: { accent: string; accentDark: string }
  selected: boolean
  onClick: () => void
}) {
  const borderRadius = `calc(${themeRadii[theme.radius ?? "medium"]} * 0.5)`
  const half = (surface: string, accent: string) => (
    <span className="flex items-end p-2" style={{ background: surface }}>
      <span className="h-3 w-8" style={{ background: accent, borderRadius }} />
    </span>
  )
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-2 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring",
        selected && "border-primary ring-1 ring-primary"
      )}
    >
      <span aria-hidden className="grid h-14 grid-cols-2 overflow-hidden rounded-lg border">
        {half(theme.tint ? `color-mix(in oklab, ${theme.tint} 10%, white)` : "#fafafa", theme.accent ?? own.accent)}
        {half(theme.tint ? `color-mix(in oklab, ${theme.tint} 14%, #18181b)` : "#27272a", theme.accentDark ?? own.accentDark)}
      </span>
      <span className="flex items-center justify-between px-0.5 text-sm font-medium" style={{ fontFamily: themeFonts[theme.font ?? "geist"] }}>
        {label}
        {selected && <CheckIcon className="size-4 text-primary" />}
      </span>
    </button>
  )
}

export { ThemeEditor }
export type { ThemeEditorLabels }
