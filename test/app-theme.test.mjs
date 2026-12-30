import assert from "node:assert/strict";
import { test } from "node:test";

import { sameTheme, themeCSS, themePresets, themeReady } from "../dist/app-theme.js";
import { ThemeEditor } from "../dist/theme-editor.js";
import { contrast, css, html, token } from "./kit.mjs";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const vars = (css, selector) => Object.fromEntries((css.split(`${selector}{`)[1]?.split("}")[0] ?? "").split(";").filter(Boolean).map((v) => v.split(/:(.*)/s)));

test("nothing set is no CSS, and an accent stays in its theme", () => {
  assert.equal(themeCSS({}), "");
  const light = themeCSS({ accent: "#0b5394" });
  assert.equal(vars(light, ":root:not(.dark)")["--primary"], "#0b5394");
  assert.doesNotMatch(light, /(^|})\.dark/);
  assert.equal(themeCSS({ radius: "full", density: "compact" }), ":root{--radius:1.25rem;--spacing:0.22rem}");
});

test("a tint goes into every surface of both themes, over theme.css's own value", () => {
  const out = themeCSS({ tint: "#4c566a" });
  for (const [selector, block] of [[":root:not(.dark)", "\n:root {"], [".dark", "\n.dark {"]]) {
    const own = css.slice(css.indexOf(block));
    const set = Object.entries(vars(out, selector));
    assert.equal(set.length, 11);
    for (const [name, value] of set) {
      const base = value.match(/^color-mix\(in oklab, #4c566a \d+%, (.+)\)$/)[1].replace("white", "oklch(1 0 0)");
      const token = own.match(new RegExp(`${name}: (.+);`))[1];
      // The dark lines are see-through there, and the light sidebar has a tint of its own from white.
      if (!token.includes("/") && name !== "--sidebar") assert.equal(base, token, `${selector} ${name}`);
    }
  }
});

test("only colours and known choices make it into the CSS, whatever comes", () => {
  for (const bad of [
    { accent: "red", accentDark: "#fff}body{display:none", tint: "#fff;}", radius: "huge", font: "x}*{", density: "airy" },
    { accent: 1, tint: {}, radius: "constructor", font: null },
  ]) assert.equal(themeCSS(bad), "");
});

test("a button's text is readable on any accent", () => {
  for (const accent of ["#000000", "#ffffff", "#4f46e5", "#fbbf24", "#777777", "#ff4fa3", "#a3e635"]) {
    const set = vars(themeCSS({ accentDark: accent }), ".dark");
    assert.ok(contrast(rgb(accent), rgb(set["--primary-foreground"])) >= 4, accent);
  }
});

test("every preset is one of a kind, with accents readable in their theme", () => {
  for (const { id, theme } of themePresets) {
    assert.deepEqual(themePresets.filter((p) => sameTheme(p.theme, theme)).map((p) => p.id), [id]);
    if (!theme.accent) continue;
    assert.ok(contrast(rgb(theme.accent), [1, 1, 1]) >= 4.5, `${id}, light`);
    assert.ok(contrast(rgb(theme.accentDark), token("dark", "card")) >= 4.5, `${id}, dark`);
  }
});

test("a theme with a colour still being typed isn't ready", () => {
  for (const [theme, ready] of [[{}, true], [{ accent: "#0b5394" }, true], [{ accentDark: "#6fa8d" }, false], [{ tint: "grey" }, false]]) assert.equal(themeReady(theme), ready);
});

test("the editor shows the theme, in the app's words", () => {
  const out = html(ThemeEditor, { value: { ...themePresets[1].theme }, onChange() {}, labels: { preset_nord: "Nord !", font: "Police" } });
  assert.match(out, /aria-pressed="true"[^>]*>(?:(?!<\/button>).)*Nord !/s);
  assert.match(out, /value="#4c566a"/);
  assert.match(out, /aria-label="Police"/);
});
