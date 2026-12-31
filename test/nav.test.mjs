// Runs on dist/, in plain Node: `pnpm build && pnpm test`. Folding, the phone's picker and the keyboard were checked in a browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { html } from "./kit.mjs";

const { AppShell } = await import("../dist/app-shell.js");
const { SideTabs } = await import("../dist/side-tabs.js");
const { Tabs, TabsContent, TabsList, TabsTrigger } = await import("../dist/tabs.js");

const Icon = () => h("svg");
const nav = (active, fold = true) => [
  { items: [{ label: "Overview", icon: Icon, href: "/", active: active === "/" }] },
  { label: "Admin", fold, items: [{ label: "People", icon: Icon, href: "/admin", active: active === "/admin", tab: false }] },
];
const sidebar = (...args) => html(AppShell, { nav: nav(...args) });

test("a folding group is closed, and says so on its button", () => {
  const markup = sidebar("/");
  assert.match(markup, /<button[^>]*aria-expanded="false"[^>]*>Admin/);
  assert.doesNotMatch(markup, /href="\/admin"/);
});

test("it is open on one of its pages", () => {
  const markup = sidebar("/admin");
  assert.match(markup, /<button[^>]*aria-expanded="true"[^>]*>Admin/);
  assert.match(markup, /<a [^>]*href="\/admin"[^>]*aria-current="page"|<a [^>]*aria-current="page"[^>]*href="\/admin"/);
});

test("a group that doesn't fold always shows its pages, under a plain label", () => {
  const markup = sidebar("/", false);
  assert.match(markup, /href="\/admin"/);
  assert.doesNotMatch(markup, /<button[^>]*>Admin/);
});

test("SideTabs names its menu and its picker, and shows the chosen panel", () => {
  const markup = html(
    SideTabs,
    { label: "Settings", value: "members", onValueChange() {}, groups: [{ tabs: [{ value: "general", label: "General", icon: Icon }] }, { title: "People", tabs: [{ value: "members", label: "Members", icon: Icon }] }] },
    h(TabsContent, { value: "general" }, "The name"),
    h(TabsContent, { value: "members" }, "Everyone")
  );
  assert.match(markup, /role="tablist"[^>]*aria-label="Settings"|aria-label="Settings"[^>]*role="tablist"/);
  assert.match(markup, /role="combobox"[^>]*aria-label="Settings"|aria-label="Settings"[^>]*role="combobox"/);
  assert.match(markup, /aria-orientation="vertical"/);
  assert.ok(markup.includes("Everyone") && !markup.includes("The name"));
});

test("SideTabs folds only with a key, keeping its tabs' names for screen readers", () => {
  const props = { label: "Settings", value: "general", onValueChange() {}, groups: [{ title: "People", tabs: [{ value: "general", label: "General", icon: Icon }] }] };
  assert.doesNotMatch(html(SideTabs, { ...props, startFolded: true }), /Unfold menu|Fold menu/);
  assert.match(html(SideTabs, { ...props, foldKey: "menu" }), /Fold menu/);
  const folded = html(SideTabs, { ...props, foldKey: "menu", startFolded: true });
  assert.match(folded, /aria-label="Unfold menu"/);
  assert.match(folded, /role="tab"[^>]*aria-label="General"|aria-label="General"[^>]*role="tab"/);
});

test("SideTabs centers its icons once folded", () => {
  const tab = (startFolded) =>
    html(SideTabs, { label: "Settings", value: "general", onValueChange() {}, foldKey: "menu", startFolded, groups: [{ tabs: [{ value: "general", label: "General", icon: Icon }] }] }).match(/<button[^>]*role="tab"[^>]*>/)[0];
  assert.match(tab(true), /tabs-list:justify-center/);
  // The vertical tabs' own alignment outweighs a plain justify-center.
  assert.doesNotMatch(tab(true), /tabs-list:justify-start/);
  assert.match(tab(false), /tabs-list:justify-start/);
});

test("tabs take their direction from their own list, not from vertical tabs around them", () => {
  const markup = html(
    SideTabs,
    { label: "Service", value: "settings", onValueChange() {}, groups: [{ tabs: [{ value: "settings", label: "Settings", icon: Icon }] }] },
    h(TabsContent, { value: "settings" }, h(Tabs, { defaultValue: "general" }, h(TabsList, null, h(TabsTrigger, { value: "general" }, "General"))))
  );
  const [outer, inner] = markup.match(/<[^>]*role="tablist"[^>]*>/g);
  assert.match(outer, /data-orientation="vertical"/);
  assert.match(inner, /data-orientation="horizontal"/);
  // Any Tabs around would match group-data-*/tabs.
  assert.doesNotMatch(markup, /group-data-(vertical|horizontal)\/tabs:/);
});
