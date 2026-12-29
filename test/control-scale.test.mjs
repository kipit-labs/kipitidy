// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { classes } from "./kit.mjs";

const { Button } = await import("../dist/button.js");
const { Toggle } = await import("../dist/toggle.js");

const icon = h("svg");
/** What makes a size: its box, its corners, its text and its icons. */
const box = (type, size) => classes(type, { size, variant: "outline", tooltip: false }, icon).filter((c) => /^(h|size)-|^rounded-|^text-(xs|sm|base|\[)|^\[&_svg.*size-[\d.]+$/.test(c)).sort();

for (const size of ["xs", "sm", "default", "lg", "field", "icon-xs", "icon-sm", "icon", "icon-lg"])
  test(`Toggle ${size} is Button ${size}`, () => {
    assert.ok(box(Button, size).some((c) => /^(h|size)-/.test(c)), "has a height");
    assert.deepEqual(box(Toggle, size), box(Button, size));
  });

test("Button keeps its heights, and has one for beside a floating field", () => {
  const heights = { xs: "h-7", sm: "h-8", default: "h-9", lg: "h-10", field: "h-14", "icon-xs": "size-7", "icon-sm": "size-8", icon: "size-9", "icon-lg": "size-10" };
  for (const [size, height] of Object.entries(heights)) assert.ok(classes(Button, { size }).includes(height), size);
  assert.ok(classes(Button, { size: "field" }).includes("rounded-xl"));
});

test("a fill reaches the edge of its button; only the outlined one stops at its border", () => {
  for (const variant of ["default", "secondary", "destructive", "ghost"]) assert.ok(!classes(Button, { variant }).includes("bg-clip-padding"), variant);
  for (const type of [Button, Toggle]) assert.ok(classes(type, { variant: "outline" }).includes("bg-clip-padding"));
});

test("a pressed Toggle has a fill of its own, not the hovered one's", () => {
  for (const variant of ["default", "outline"]) {
    const c = classes(Toggle, { variant });
    const fill = (state) => c.find((x) => x.startsWith(`${state}:bg-`))?.slice(state.length + 1);
    assert.ok(fill("aria-pressed") && fill("hover"));
    assert.notEqual(fill("aria-pressed"), fill("hover"));
    // An app restyles it with aria-pressed: alone, so nothing of the kit's may be more specific in dark.
    assert.deepEqual(c.filter((x) => x.startsWith("dark:") && /:(bg|border|text)-/.test(x) && !/not-aria-pressed|invalid/.test(x)), []);
  }
});
