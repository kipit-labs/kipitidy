// Runs on dist/, in plain Node: `pnpm build && pnpm test`. Dragging, resizing and the phone's stack were checked in a browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { html } from "./kit.mjs";

const { closePane, insertPane, movePane, nextPaneId, paneBeside, paneColumns, paneList, parsePaneLayout, placePanes, resizeSplit, swapPanes } = await import("../dist/pane-layout.js");
const { Panes } = await import("../dist/panes.js");
const { SidebarFold } = await import("../dist/sidebar-fold.js");
const { SidebarProvider } = await import("../dist/sidebar.js");
const { createElement: h } = await import("react");

const names = (layout) => paneList(layout).map((p) => p.value).join("");
const abc = paneColumns(["a", "b", "c"]);
const at = (layout, id) => Object.values(placePanes(layout).panes.get(id)).map((n) => Math.round(n * 100));
/** Whatever was done, panes cover the area exactly, with distinct ids. */
const whole = (layout) => {
  const rects = [...placePanes(layout).panes.values()];
  assert.equal(rects.length, paneList(layout).length);
  assert.ok(Math.abs(rects.reduce((sum, r) => sum + r.width * r.height, 0) - 1) < 1e-9);
};

test("columns share the width equally", () => {
  assert.deepEqual([1, 2, 3].map((id) => at(abc, id)), [[0, 0, 33, 100], [33, 0, 33, 100], [67, 0, 33, 100]]);
});

test("a pane opens at a side of another, or along the whole area", () => {
  const below = insertPane(abc, 2, "bottom", { id: nextPaneId(abc), value: "d" });
  assert.equal(names(below), "abdc");
  assert.deepEqual(at(below, 4), [33, 50, 33, 50]);
  assert.deepEqual(at(insertPane(abc, null, "top", { id: 4, value: "d" }), 4), [0, 0, 100, 50]);
});

test("closing gives the room to the neighbours, and never empties the area", () => {
  const two = closePane(abc, 1);
  assert.equal(names(two), "bc");
  whole(two);
  const one = closePane(two, 3);
  assert.deepEqual(closePane(one, 2), one);
});

test("panes move and swap, keeping their ids", () => {
  const moved = movePane(abc, 3, 1, "top");
  assert.equal(names(moved), "cab");
  assert.deepEqual(at(moved, 3), [0, 0, 33, 50]);
  assert.deepEqual(at(movePane(abc, 1, null, "bottom"), 1), [0, 50, 100, 50]);
  assert.equal(names(swapPanes(abc, 1, 3)), "cba");
  assert.deepEqual(movePane(abc, 1, 1, "left"), abc);
  for (const id of [1, 2, 3]) for (const target of [null, 1, 2, 3]) for (const side of ["left", "right", "top", "bottom"]) whole(movePane(abc, id, target, side));
});

test("a split resizes alone, by its path", () => {
  const wider = resizeSplit(abc, "b", 0.75);
  assert.deepEqual([1, 2, 3].map((id) => at(wider, id)[2]), [33, 50, 17]);
});

test("the pane beside is the one sharing most of the edge", () => {
  const places = placePanes(insertPane(resizeSplit(paneColumns(["a", "b"]), "", 0.5), 2, "bottom", { id: 3, value: "c" })).panes;
  assert.equal(paneBeside(places, 3, "left"), 1);
  assert.equal(paneBeside(places, 3, "top"), 2);
  assert.equal(paneBeside(places, 1, "left"), undefined);
});

test("a stored layout is read back without what is gone, and refused when it is broken", () => {
  const known = (v) => (typeof v === "string" && v !== "b" ? v : null);
  assert.equal(names(parsePaneLayout(JSON.stringify(abc), known)), "ac");
  assert.equal(parsePaneLayout(JSON.stringify(abc), () => null), null);
  for (const bad of [null, "", "{", "null", "[]", '{"split":"row","ratio":2,"first":{"id":1,"value":"a"},"second":{"id":2,"value":"c"}}', '{"split":"row","ratio":0.5,"first":{"id":1,"value":"a"},"second":{"id":1,"value":"c"}}', '{"split":"row","ratio":0.5}'])
    assert.equal(parsePaneLayout(bad, known), null, String(bad));
});

test("panes and their buttons are named, and the last one can't be closed or moved", () => {
  const draw = (layout) => html(Panes, { layout, onLayoutChange() {}, paneLabel: (v) => v, newValue: (v) => v, children: ({ value }) => `content of ${value}` });
  const markup = draw(abc);
  assert.match(markup, /<section[^>]*aria-label="b"/);
  assert.match(markup, /aria-label="Close b"/);
  assert.match(markup, /aria-label="Move b"/);
  assert.equal(markup.match(/role="separator"/g).length, 2);
  assert.doesNotMatch(draw(paneColumns(["a"])), /Close|Move|separator/);
});

test("on the icon rail, a folding group with an icon is one button with its name", () => {
  const rail = html(SidebarProvider, { defaultOpen: false }, h(SidebarFold, { label: "Access", icon: h("svg", { id: "i" }), active: true }, "its pages"));
  assert.match(rail, /<button[^>]*aria-haspopup="dialog"[^>]*>.*id="i".*Access/);
  assert.ok(!rail.includes("its pages"));
});
