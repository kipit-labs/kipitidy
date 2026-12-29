// What the tests of the components' classes and of the theme's colours share.
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

export const html = (type, props, ...children) => renderToString(h(type, props, ...children));
/** The classes a component's root ends up with. */
export const classes = (...args) => html(...args).match(/class="([^"]*)"/)[1].replaceAll("&amp;", "&").replaceAll("&#x27;", "'").split(" ");

export const css = readFileSync(new URL("../theme.css", import.meta.url), "utf8");

/** A theme's token (a grey or a colour in oklch) as sRGB, 0 to 1. */
export function token(theme, name) {
  const block = css.slice(css.indexOf(theme === "dark" ? "\n.dark {" : "\n:root {"));
  const [, l, c, hue] = block.match(new RegExp(`--${name}: oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\)`)).map(Number);
  const [a, b] = [Math.cos, Math.sin].map((f) => c * f((hue * Math.PI) / 180));
  const [x, y, z] = [[0.3963377774, 0.2158037573], [-0.1055613458, -0.0638541728], [-0.0894841775, -1.291485548]].map(([p, q]) => (l + p * a + q * b) ** 3);
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ].map((v) => Math.min(1, Math.max(0, v))).map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
}

/** Colour a at some opacity over b. */
export const over = (a, b, opacity) => a.map((v, i) => v * opacity + b[i] * (1 - opacity));

/** WCAG's contrast ratio. */
export function contrast(a, b) {
  const [x, y] = [a, b].map((c) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)).sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
