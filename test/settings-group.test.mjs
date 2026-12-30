import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingRow, SettingsGroup } from "../dist/settings-group.js";

const labelled = (html, role) => {
  const id = html.match(new RegExp(`${role}[^>]* aria-labelledby="([^"]+)"`))?.[1];
  return id && html.match(new RegExp(`id="${id}"[^>]*>([^<]+)<`))?.[1];
};

test("the group and its row are named by what they show", () => {
  const html = renderToStaticMarkup(h(SettingsGroup, { title: "Profile" }, h(SettingRow, { label: "Name", value: "Robin" })));
  assert.equal(labelled(html, "<section"), "Profile");
  assert.equal(labelled(html, 'role="group"'), "Name");
});

test("a group without a title points at none, and an empty row holds no empty boxes", () => {
  const html = renderToStaticMarkup(h(SettingsGroup, null, h(SettingRow, { label: "Name" })));
  assert.doesNotMatch(html, /<section[^>]*aria-labelledby/);
  assert.doesNotMatch(html, /<div[^>]*><\/div>/);
});
