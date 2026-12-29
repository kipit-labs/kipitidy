// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { classes, css } from "./kit.mjs";

const { Button } = await import("../dist/button.js");
const { Toggle } = await import("../dist/toggle.js");
const { Switch } = await import("../dist/switch.js");
const source = (file) => readFileSync(new URL(`../dist/${file}.js`, import.meta.url), "utf8");

test("controls take a finger's tap around them, a link in a text doesn't", () => {
  for (const type of [Button, Toggle, Switch]) assert.ok(classes(type, {}).includes("touch-target"));
  assert.ok(source("sortable-list").includes("touch-target"));
  assert.ok(!classes(Button, { variant: "link" }).includes("touch-target"));
});

test("the area is for touch screens only", () => {
  const at = css.indexOf("@media (pointer: coarse)");
  assert.ok(at > 0);
  assert.equal(css.slice(0, at).includes(".touch-target"), false);
});

test("menu items grow to 44px on touch", () => {
  for (const [file, items] of [["dropdown-menu", 4], ["context-menu", 1], ["select", 1], ["combobox", 1], ["command", 1]])
    assert.equal(source(file).split("pointer-coarse:min-h-11").length - 1, items, file);
});

test("buttons, toggles and menu items have a pressed state", () => {
  for (const variant of ["default", "outline", "secondary", "ghost", "destructive", "link"]) assert.ok(classes(Button, { variant }).some((c) => c.startsWith("active:")), variant);
  assert.ok(classes(Toggle, {}).some((c) => c.startsWith("active:")));
  for (const file of ["dropdown-menu", "context-menu", "select", "combobox", "command"]) assert.match(source(file), /[ "]active:bg-/, file);
});
