// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { html } from "./kit.mjs";

const { ThemeSelect } = await import("../dist/theme-select.js");
const words = (props) => {
  const out = html(ThemeSelect, props);
  return [out.match(/aria-label="([^"]*)"/)[1], ...out.replace(/<[^>]*>/g, " ").trim().split(/\s+/)];
};

test("a theme choice is in English, or in the app's words", () => {
  assert.deepEqual(words({}), ["Theme", "Light", "Dark", "System"]);
  assert.deepEqual(words({ labels: { theme: "Thème", light: "Clair", dark: "Sombre", system: "Auto" } }), ["Thème", "Clair", "Sombre", "Auto"]);
  assert.deepEqual(words({ labels: { dark: "Night" } }), ["Theme", "Light", "Night", "System"]);
});
