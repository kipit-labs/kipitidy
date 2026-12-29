// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { css, html } from "./kit.mjs";
import { createElement as h } from "react";

const { CardTitle } = await import("../dist/card.js");
const { Section } = await import("../dist/section.js");
const { SortableList } = await import("../dist/sortable-list.js");

test("a card's title is a heading, of the level asked for", () => {
  assert.match(html(CardTitle, {}, "Backups"), /^<h2 [^>]*>Backups<\/h2>$/);
  assert.match(html(CardTitle, { level: 3 }, "Backups"), /^<h3 /);
  assert.match(html(Section, { title: "Backups" }), /<h2 [^>]*>Backups<\/h2>/);
  assert.match(html(CardTitle, {}, h("h2", {}, "Backups")), /^<div [^>]*><h2>Backups<\/h2><\/div>$/);
});

test("a sortable list is one element, so what its parent spaces is the list", () => {
  const list = html("main", {}, h(SortableList, { items: ["a"], getId: (x) => x, itemLabel: (x) => x, onReorder() {}, renderItem: (x) => x }));
  assert.match(list, /^<main><div[^>]*>.*<\/div><\/main>$/s);
});

test("with reduced motion, what opens and closes doesn't animate, and still says it ended", () => {
  const rule = css.match(/@media \(prefers-reduced-motion: reduce\) \{\s*\[class\*="animate-in"\][^}]*\}/)?.[0];
  assert.match(rule ?? "", /animation-duration: 0\.01ms/); // "none" would end nothing: SaveBar waits for animationend
});
