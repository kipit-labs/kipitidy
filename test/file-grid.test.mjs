// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { html } from "./kit.mjs";

const { FileGrid, FileTile } = await import("../dist/file-grid.js");
const { FileViewSwitch, useFileView } = await import("../dist/file-view.js");
const { TooltipProvider } = await import("../dist/tooltip.js");

test("a tile's link holds its name alone, its actions beside it", () => {
  const out = html(FileTile, {
    name: "Water bill",
    link: h("a", { href: "/1", className: "mine" }),
    preview: h("img", { alt: "", src: "/1.jpg" }),
    meta: "14 Nov",
    actions: h("button", {}, "More"),
  });
  const [, classes, inside] = out.match(/<a href="\/1" class="([^"]*)"[^>]*>(.*?)<\/a>/);
  assert.equal(inside.replace(/<[^>]*>/g, ""), "Water bill");
  assert.ok(classes.split(" ").includes("mine"));
  assert.ok(classes.split(" ").includes("after:inset-0"));
});

test("a tile with nowhere to go has no link", () => {
  assert.doesNotMatch(html(FileTile, { name: "Concert.mkv" }), /<a |<button/);
});

test("the grid is a list, and is named", () => {
  assert.match(html(FileGrid, { "aria-label": "Files" }, h(FileTile, { name: "a" })), /^<ul (?=[^>]*role="list")(?=[^>]*aria-label="Files")[^>]*><li /);
});

test("the view switch names its options, in the app's words", () => {
  const names = (props) => [...html(TooltipProvider, {}, h(FileViewSwitch, { view: "list", onViewChange() {}, ...props })).matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(names({}), ["View", "Grid", "List"]);
  assert.deepEqual(names({ labels: { view: "Affichage", grid: "Grille", list: "Liste" } }), ["Affichage", "Grille", "Liste"]);
});

test("the view is the one kept on this device, else the app's default", (t) => {
  const kept = { good: "grid", bad: "tiles" };
  const view = (key) => {
    const out = html(function View() {
      return useFileView(key, "list")[0];
    });
    return out;
  };
  t.after(() => delete globalThis.localStorage);
  const set = (value) => Object.defineProperty(globalThis, "localStorage", { value, configurable: true });
  set({ getItem: (key) => kept[key] ?? null });
  assert.deepEqual(["good", "bad", "none"].map(view), ["grid", "list", "list"]);
  set({ getItem() { throw new Error("blocked"); } });
  assert.equal(view("good"), "list");
});
