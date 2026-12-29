// Runs on dist/, in plain Node: `pnpm build && pnpm test`. How it opens and reads out was checked in a browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { html } from "./kit.mjs";

const { Button } = await import("../dist/button.js");
const { Toggle } = await import("../dist/toggle.js");
const { Tip } = await import("../dist/tooltip.js");
const { DropdownMenu, DropdownMenuTrigger } = await import("../dist/dropdown-menu.js");

const icon = h("svg");
/** A closed tooltip's trigger says so in data-state. None of these is under a TooltipProvider: none is needed. */
const tipped = (markup) => markup.includes('data-state="closed"');

test("an icon button's name is its tooltip", () => {
  assert.ok(tipped(html(Button, { size: "icon", "aria-label": "Search" }, icon)));
  assert.ok(tipped(html(Button, { size: "icon-xs", title: "Search" }, icon)));
  assert.ok(tipped(html(Button, { size: "icon", asChild: true }, h("a", { href: "/", "aria-label": "Home" }, icon))), "named by its link");
});

test("a button with a text, or no name, has none", () => {
  assert.ok(!tipped(html(Button, { "aria-label": "Revoke the first link" }, "Revoke")));
  assert.ok(!tipped(html(Button, { size: "icon" }, icon)));
});

test("tooltip={false} leaves it off, and a title still names the button", () => {
  assert.ok(!tipped(html(Button, { size: "icon", "aria-label": "Search", tooltip: false }, icon)));
  const titled = html(Button, { size: "icon", title: "Search", tooltip: false }, icon);
  assert.ok(!tipped(titled) && titled.includes('aria-label="Search"') && !titled.includes("title="));
});

test("a Toggle has one when it shows an icon alone", () => {
  const named = (props, child = icon) => !!Toggle({ "aria-label": "Mute", ...props, children: child }).props.name;
  assert.ok(named({}) && named({ size: "icon" }));
  assert.ok(!named({ tooltip: false }) && !named({}, "Mute") && !named({}, h("span", {}, "Mute")));
});

test("a Toggle in a tooltip still says it is on", () => {
  const on = { "aria-label": "Mute", defaultPressed: true };
  assert.match(html(Toggle, on, icon), /data-state="on"/);
  assert.match(html(Tip, { content: "Mute" }, h(Toggle, on, icon)), /data-state="on"/);
});

test("inside a Tip, the Tip's is the only one", () => {
  const inTip = (...child) => html(Tip, { content: "Search here" }, h(...child));
  const button = { size: "icon", "aria-label": "Search" };
  assert.equal(inTip(Button, button, icon), inTip(Button, { ...button, tooltip: false }, icon));
  const menu = (props) => html(DropdownMenu, {}, h(Tip, { content: "Search here" }, h(DropdownMenuTrigger, { asChild: true }, h(Button, props, icon))));
  assert.equal(menu(button).replace(/radix-[^"]*/g, ""), menu({ ...button, tooltip: false }).replace(/radix-[^"]*/g, ""));
});
