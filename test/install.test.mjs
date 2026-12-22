// Runs on dist/, in plain Node with a faked browser: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const { InstallCard } = await import("../dist/install-card.js");
let copies = 0;
/** A fresh copy of the module in a browser that says this. */
async function load({ userAgent = "Chrome", maxTouchPoints = 0, standalone = false } = {}) {
  globalThis.window = new EventTarget();
  globalThis.matchMedia = () => ({ matches: standalone });
  const kept = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) } });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { userAgent, maxTouchPoints } });
  return import(`../dist/use-install.js?${copies++}`);
}
function offer(prompt) {
  const e = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), { prompt, userChoice: Promise.resolve({ outcome: "accepted" }) });
  window.dispatchEvent(e);
  return e;
}

test("renders nothing on the server", () => {
  assert.equal(renderToString(createElement(InstallCard, { title: "Install" })), "");
});

test("leaves the browser's own banner alone until asked to listen", async () => {
  const m = await load();
  assert.equal(offer(async () => {}).defaultPrevented, false);
  m.listenForInstall();
  assert.equal(offer(async () => {}).defaultPrevented, true);
});

test("prompts once for a double click, and again after a failure", async () => {
  const m = await load();
  m.listenForInstall();
  let prompts = 0;
  offer(async () => {
    if (++prompts === 1) throw new Error("not allowed");
  });
  await assert.rejects(m.install());
  assert.deepEqual(await Promise.all([m.install(), m.install()]), [true, false]);
  assert.equal(prompts, 2);
});

test("knows iPhones and iPads, iPadOS's Mac-looking Safari too, from Macs", async () => {
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15";
  assert.equal((await load({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", maxTouchPoints: 5 })).isIOS(), true);
  assert.equal((await load({ userAgent: mac, maxTouchPoints: 5 })).isIOS(), true);
  assert.equal((await load({ userAgent: mac })).isIOS(), false);
});
