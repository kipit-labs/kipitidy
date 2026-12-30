/** An app's look over the kit's own: every field may be missing, and is the app's own then. */
export type AppTheme = {
  /** #rrggbb, for buttons, links and focus rings in the light theme. */
  accent?: string
  /** The same in the dark theme: one colour rarely reads well in both. */
  accentDark?: string
  /** #rrggbb, mixed lightly into backgrounds, surfaces and borders. */
  tint?: string
  radius?: "none" | "small" | "medium" | "large" | "full"
  font?: "geist" | "system" | "serif" | "mono"
  density?: "comfortable" | "compact"
}

const colours = ["accent", "accentDark", "tint"] as const
const hexRe = /^#[0-9a-f]{6}$/i

export const themeRadii: Record<NonNullable<AppTheme["radius"]>, string> = {
  none: "0rem",
  small: "0.375rem",
  medium: "0.625rem",
  large: "0.875rem",
  full: "1.25rem",
}

export const themeFonts: Record<NonNullable<AppTheme["font"]>, string> = {
  geist: "'Geist Variable', sans-serif",
  system: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "ui-serif, Georgia, Cambria, 'Times New Roman', serif",
  mono: "'Geist Mono Variable', ui-monospace, monospace",
}

/** Tailwind's spacing unit: every padding, gap and size scales with it. */
export const themeDensities: Record<NonNullable<AppTheme["density"]>, string> = { comfortable: "0.25rem", compact: "0.22rem" }

/** The choices that are the kit's own: picked, they are left out of the theme. */
export const themeDefaults = { radius: "medium", font: "geist", density: "comfortable" } as const

/** Complete looks to start from, the app's own first. Each accent has a 4.5:1 contrast with its theme. */
export const themePresets = [
  { id: "own", theme: {} },
  { id: "nord", theme: { accent: "#4c6a92", accentDark: "#88c0d0", tint: "#4c566a" } },
  { id: "solarized", theme: { accent: "#2075b5", accentDark: "#2aa198", tint: "#b58900", radius: "small" } },
  { id: "forest", theme: { accent: "#15803d", accentDark: "#4ade80", tint: "#166534", radius: "large" } },
  { id: "midnight", theme: { accent: "#4f46e5", accentDark: "#818cf8", tint: "#312e81", radius: "large" } },
  { id: "rose", theme: { accent: "#e11d48", accentDark: "#fb7185", tint: "#be123c", radius: "full", font: "system" } },
  { id: "paper", theme: { accent: "#9a3412", accentDark: "#fdba74", tint: "#a16207", radius: "small", font: "serif" } },
  { id: "terminal", theme: { accent: "#15803d", accentDark: "#4ade80", radius: "none", font: "mono", density: "compact" } },
] as const satisfies readonly { id: string; theme: AppTheme }[]

const keys = [...colours, "radius", "font", "density"] as const

export const sameTheme = (a: AppTheme, b: AppTheme) => keys.every((k) => (a[k] ?? "") === (b[k] ?? ""))

/** Whether no colour is still being typed: check it before saving what ThemeEditor gives. */
export const themeReady = (t: AppTheme) => colours.every((k) => !t[k] || hexRe.test(t[k]))

/** The share of the tint in each surface, over theme.css's value (made opaque for the dark lines): light, then dark. */
const tinted: [string, number, string, number, string][] = [
  ["--background", 3, "white", 7, "oklch(0.145 0 0)"],
  ["--card", 1, "white", 8, "oklch(0.205 0 0)"],
  ["--popover", 1, "white", 8, "oklch(0.205 0 0)"],
  ["--sidebar", 6, "white", 8, "oklch(0.205 0 0)"],
  ["--muted", 8, "oklch(0.97 0 0)", 10, "oklch(0.269 0 0)"],
  ["--secondary", 8, "oklch(0.97 0 0)", 10, "oklch(0.269 0 0)"],
  ["--accent", 8, "oklch(0.93 0 0)", 10, "oklch(0.269 0 0)"],
  ["--sidebar-accent", 10, "oklch(0.93 0 0)", 10, "oklch(0.269 0 0)"],
  ["--border", 12, "oklch(0.922 0 0)", 12, "oklch(0.275 0 0)"],
  ["--input", 12, "oklch(0.922 0 0)", 12, "oklch(0.31 0 0)"],
  ["--sidebar-border", 12, "oklch(0.922 0 0)", 12, "oklch(0.275 0 0)"],
]

const hex = (v: unknown) => (typeof v === "string" && hexRe.test(v) ? v : undefined)
const known = (table: Record<string, string>, v: unknown) => (typeof v === "string" && Object.hasOwn(table, v) ? table[v] : undefined)

/** White or near black, whichever reads better on a #rrggbb, by WCAG contrast. */
function readableOn(colour: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(colour.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05
  const darkText = 0.0582 // #16161a's luminance, + 0.05
  return l / darkText > 1.05 / l ? "#16161a" : "#ffffff"
}

/**
 * The CSS giving a theme to the kit's tokens, "" when nothing is set: put it in a <style> after the app's own CSS. Safe
 * whatever comes from a server: only #rrggbb colours and known choices make it in.
 */
export function themeCSS(t: AppTheme): string {
  const rule = (selector: string, vars: [string, string | undefined][]) => {
    const set = vars.filter(([, v]) => v).map(([k, v]) => `${k}:${v}`)
    return set.length ? `${selector}{${set.join(";")}}` : ""
  }
  const accent = (v?: string): [string, string | undefined][] => {
    const text = v && readableOn(v)
    return [
      ["--primary", v],
      ["--primary-foreground", text],
      ["--ring", v],
      ["--sidebar-primary", v],
      ["--sidebar-primary-foreground", text],
      ["--sidebar-ring", v],
    ]
  }
  const tint = hex(t.tint)
  const mix = (pct: number, base: string) => tint && `color-mix(in oklab, ${tint} ${pct}%, ${base})`
  return (
    // Never on a bare :root: a light value there would beat the app's .dark one, same specificity and later.
    rule(":root:not(.dark)", [...accent(hex(t.accent)), ...tinted.map(([k, pct, base]): [string, string | undefined] => [k, mix(pct, base)])]) +
    rule(".dark", [...accent(hex(t.accentDark)), ...tinted.map(([k, , , pct, base]): [string, string | undefined] => [k, mix(pct, base)])]) +
    rule(":root", [
      ["--radius", known(themeRadii, t.radius)],
      ["--app-font", known(themeFonts, t.font)],
      ["--spacing", known(themeDensities, t.density)],
    ])
  )
}
