// Draws a critter from an id, as SVG markup. Plain TypeScript with no import, so it can move out of the kit as is.
//
// Faces are frozen: the order and length of these lists, and the order of the picks in `critterTraits`, decide who gets
// which one. Changing them changes people's faces.

/** On dark, on light, and the tile on light (on dark, critter.css tints the tile from the first). */
const colors = [
  ["#ff4fa3", "#ff4fa3", "#ffdeed"],
  ["#38bdf8", "#38bdf8", "#cbf2ff"],
  ["#8b5cf6", "#8b5cf6", "#ece6ff"],
  ["#a3e635", "#94d616", "#e1f2cf"],
  ["#3dd6b0", "#3dd6b0", "#caf7e7"],
  ["#ff9f1c", "#ff9f1c", "#ffe5c9"],
  ["#f5c518", "#e7b700", "#f8ebc6"],
  ["#4f6bff", "#4f6bff", "#deeaff"],
  ["#ff6b4a", "#ff6b4a", "#ffe0d5"],
  ["#e5e5ea", "#bdbdc2", "#ebebf0"],
  ["#ffb3d4", "#efa4c5", "#ffdeef"],
  ["#a8e4ff", "#8cc7e2", "#c9f3ff"],
  ["#c9b6ff", "#c3b0f9", "#eee5ff"],
  ["#b5f2dd", "#91ccb8", "#cbf7e7"],
  ["#ffcf9e", "#e3b484", "#ffe6c8"],
  ["#12929f", "#12929f", "#c5f5fc"],
  ["#e5383b", "#e5383b", "#ffdfda"],
  ["#2fa84f", "#2fa84f", "#d6f5d9"],
  ["#d14bf0", "#d14bf0", "#fae1ff"],
  ["#b07a4f", "#b07a4f", "#ffe4cb"],
] as const

/** A rounded rectangle, as path data. */
const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`
/** The same, mirrored on the other side. */
const pair = (x: number, y: number, w: number, h: number, r: number) => box(x, y, w, h, r) + box(26 - x - w, y, w, h, r)

/** Each body, and its feet when "socks" can colour them. */
const bodies: { body: string; feet?: string }[] = [
  { body: box(6, 7, 14, 13, 3.4) + box(3, 12, 20, 3.8, 1.9), feet: pair(7.2, 17, 4.4, 6, 1.7) }, // buddy
  { body: box(3.8, 7, 18.4, 16, 6) }, // blob
  { body: box(5, 7, 16, 13, 5) + pair(5, 14, 4.7, 9, 2.2) + box(10.7, 14, 4.6, 9, 2.2) }, // ghost
  { body: box(6.3, 7, 13.4, 16, 4.4) + box(3.8, 13, 18.4, 3.4, 1.7) }, // tall
  { body: box(3, 7, 20, 13.4, 5), feet: pair(5.6, 17, 4.8, 6, 1.9) }, // squat
  { body: box(6.3, 7, 13.4, 13.6, 3.8) + box(3, 11.8, 20, 3.4, 1.7) + pair(3, 8, 3.4, 7, 1.7), feet: pair(7.4, 17, 4.4, 6, 1.7) }, // cheer
  { body: box(4.6, 7, 16.8, 11.4, 2.6) + box(8, 15, 10, 6.5, 1.8), feet: box(6.8, 19.6, 12.4, 3.4, 1.7) }, // robot
  { body: box(6.3, 7, 13.4, 12, 4.6) + box(3.6, 13.4, 18.8, 9.6, 4.4) }, // pear
  { body: box(4.4, 7, 17.2, 11.8, 5.2), feet: pair(3.4, 14.6, 4, 8.4, 2) + pair(8.6, 15, 3.8, 8, 1.9) }, // octopus
  { body: box(4.3, 7, 17.4, 14.4, 7), feet: pair(8.8, 18, 3, 5, 1.4) }, // chick
  { body: box(4.8, 7, 16.4, 12, 4) + pair(4.8, 12, 6.2, 11, 2.8) }, // tooth
  { body: box(6.3, 7, 13.4, 13, 4) + box(2.8, 11, 20.4, 4.4, 2.1) + pair(2.8, 11, 4, 10.4, 2), feet: pair(8, 17, 4.3, 6, 1.7) }, // ape
]

const ink = "#16161a"
const skin = (d: string) => `<path d="${d}"/>`
const light = (d: string) => `<path class="critter-light" d="${d}"/>`
const dark = (d: string) => `<path class="critter-dark" d="${d}"/>`
const line = (d: string) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`
const dot = (x: number, y: number, r: number, fill = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`

/** Drawn behind the body, except the floppy ears, which hang in front of it. */
const tops = {
  nub: skin(box(10.8, 3, 4.4, 8, 2.1)),
  pointy: skin("M6.6 11V4.6q0-1.5 1.3-.7L13 7.6l5.1-3.7q1.3-.8 1.3.7V11z"),
  round: skin(pair(4.8, 2.8, 6.6, 6.6, 3.3)),
  bunny: skin(pair(7.4, 1.6, 3.8, 10, 1.9)),
  antenna: skin(box(12.3, 4, 1.4, 5, 0.7)) + light(box(10.9, 1.6, 4.2, 4.2, 2.1)),
  leaf: skin(box(12.3, 4.5, 1.4, 4, 0.7)) + light("M13 6Q8 6.2 7.4 1.8Q12.8 1.8 13 6zM13 6Q18 6.2 18.6 1.8Q13.2 1.8 13 6z"),
  spikes: `<path class="critter-spikes" d="M7.4 9L9 4.2L11 8zM11 8L13 3L15 8zM15 8L17 4.2L18.6 9z"/>`,
  horns: light("M7 10.5Q3.6 7.6 4.8 3.2Q7.4 6 11 7.4zM19 10.5Q22.4 7.6 21.2 3.2Q18.6 6 15 7.4z"),
  flop: dark(pair(2.6, 6.6, 4.4, 9, 2.2)),
  tuft: skin("M10.4 9Q8.6 4.4 12.4 2.6Q12 4.6 13.4 5Q14 3.6 16.2 3.8Q14.8 5.4 15.8 9z"),
}

const open = (x: number) => dot(x, 11, 1.6)
const shut = (x: number) => line(`M${x - 1.6} 10.7q1.6 1.76 3.2 0`)
/** Each takes the two eyes' centres. */
const eyes = {
  round: (l: number, r: number) => open(l) + open(r),
  tall: (l: number, r: number) => [l, r].map((x) => `<rect x="${x - 1.2}" y="8.84" width="2.4" height="4.32" rx="1.2" fill="${ink}"/>`).join(""),
  sleepy: (l: number, r: number) => shut(l) + shut(r),
  shiny: (l: number, r: number) => [l, r].map((x) => dot(x, 11, 1.92) + dot(x + 0.64, 10.36, 0.67, "#fff")).join(""),
  wink: (l: number, r: number) => open(l) + shut(r),
  happy: (l: number, r: number) => [l, r].map((x) => line(`M${x - 1.6} 11.6q1.6 -2.4 3.2 0`)).join(""),
  one: () => dot(13, 11, 2.8, "#fff") + dot(13, 11, 1.62),
}

const mouths = {
  smile: line("M11 15.3q2 2.1 4 0"),
  open: dot(13, 16, 1.3),
  cat: line("M10.4 15.3q1.3 1.7 2.6 0q1.3 1.7 2.6 0"),
  tooth: line("M10.9 15.3h4.2") + `<rect x="12.1" y="15.4" width="1.8" height="1.9" rx=".4" fill="#fff"/>`,
  fangs: line("M10.6 15.3h4.8") + `<path d="M11 15.5h1.4l-.7 1.8zM13.6 15.5H15l-.7 1.8z" fill="#fff"/>`,
  tongue: line("M10.9 15.3h4.2") + `<path d="M12.7 15.5h2v1.2a1 1 0 0 1-2 0z" fill="#ff7a90"/>`,
  flat: line("M11.3 15.8h3.4"),
}

const topPicks = ["nub", "pointy", "round", "bunny", "antenna", "leaf", "spikes", "horns", "flop", "tuft"] as const
const eyePicks = ["round", "tall", "sleepy", "shiny", "wink", "happy", "one"] as const
// Repeated ones come up more often.
const mouthPicks = ["smile", "smile", "smile", "open", "open", "cat", "cat", "tooth", "tooth", "fangs", "fangs", "tongue", "tongue", "flat"] as const
const markPicks = ["none", "none", "none", "cheeks", "cheeks", "muzzle", "socks", "socks"] as const

/** What an id's critter looks like. The same id always gives the same one. */
export function critterTraits(id: string) {
  // FNV-1a over the id's UTF-8 bytes, then mulberry32 for each pick.
  let state = 2166136261
  for (const byte of new TextEncoder().encode(id)) state = Math.imul(state ^ byte, 16777619)
  const index = (n: number) => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n)
  }
  const pick = <T>(list: readonly T[]) => list[index(list.length)]!
  return {
    color: index(colors.length),
    body: index(bodies.length),
    top: pick(topPicks),
    wide: index(2) === 1,
    eyes: pick(eyePicks),
    mouth: pick(mouthPicks),
    mark: pick(markPicks),
  }
}

/**
 * The critter of an id: what goes in a `viewBox="0 0 26 26"` svg, and its colours. The `.critter` rules of critter.css
 * paint it. The id only picks shapes and never ends up in the markup.
 */
export function critterSvg(id: string) {
  const t = critterTraits(id)
  const { body, feet } = bodies[t.body]!
  const [color, onLight, tile] = colors[t.color]!
  // A body with no feet can't wear socks.
  const mark = t.mark === "socks" && !feet ? "cheeks" : t.mark
  const gap = t.wide ? 3.9 : 3.1
  const flop = t.top === "flop"
  const markup =
    `<rect class="critter-tile" width="26" height="26" rx="7"/>` +
    // Room around it, and centred: floppy ears add nothing above the head.
    `<g transform="translate(13 13) scale(.86) translate(-13 ${flop ? -14.8 : -12.6})"><g class="critter-body">` +
    (flop ? "" : tops[t.top]) +
    (feet ? (mark === "socks" ? dark(feet) : skin(feet)) : "") +
    skin(body) +
    (flop ? tops.flop : "") +
    `<g class="critter-detail">` +
    (mark === "cheeks" ? dark(box(7.1, 13.2, 2.4, 2.4, 1.2) + box(16.5, 13.2, 2.4, 2.4, 1.2)) : "") +
    (mark === "muzzle" ? light(box(9, 13.6, 8, 4.9, 2.4)) : "") +
    `${mouths[t.mouth]}</g><g class="critter-eyes">${eyes[t.eyes](13 - gap, 13 + gap)}</g></g></g>`
  return { markup, color, onLight, tile }
}
