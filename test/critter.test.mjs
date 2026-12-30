// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

const { critterSvg, critterTraits } = await import("../dist/critter-svg.js");
const { Critter } = await import("../dist/critter.js");
const { PersonAvatar } = await import("../dist/person-avatar.js");

// If this fails, everyone's face changed. That is never a side effect: don't update the values to make it pass.
test("faces stay the same", () => {
  assert.deepEqual(["ana", "user-42", "é", ""].map((id) => Object.values(critterTraits(id)).join(" ")), [
    "16 9 antenna false round tooth none",
    "6 5 bunny false tall open socks",
    "18 4 pointy true shiny cat muzzle",
    "12 5 horns false happy smile socks",
  ]);
});

test("every critter draws whole", () => {
  const seen = { color: new Set(), body: new Set(), top: new Set(), eyes: new Set(), mouth: new Set(), mark: new Set() };
  for (let i = 0; i < 2000; i++) {
    const traits = critterTraits(`person-${i}`);
    for (const key in seen) seen[key].add(traits[key]);
    assert.doesNotMatch(critterSvg(`person-${i}`).markup, /undefined|NaN/);
  }
  assert.deepEqual(Object.values(seen).map((s) => s.size), [20, 12, 10, 7, 7, 4]);
});

test("named by its title, decorative without one, and the id stays out of the page", () => {
  const named = renderToString(h(Critter, { id: "<b>x", title: "Ana" }));
  assert.match(named, /role="img"[^>]*><title>Ana<\/title>/);
  assert.doesNotMatch(named, /<b>|&lt;b/);
  assert.match(renderToString(h(Critter, { id: "x" })), /aria-hidden="true"/);
});

test("a person's face comes from their avatarId, else their id", () => {
  const face = (person) => renderToString(h(PersonAvatar, { person }));
  assert.notEqual(face({ id: "local-1" }), face({ id: "local-2" }));
  assert.equal(face({ id: "local-1", avatarId: "ana" }), face({ id: "local-2", avatarId: "ana" }));
  assert.equal(face({ id: "local-1", avatarId: "ana" }), face({ id: "ana" }));
  // An API may send "" for someone without one: they must not all share a face.
  assert.equal(face({ id: "local-1", avatarId: "" }), face({ id: "local-1" }));
});
