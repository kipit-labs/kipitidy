import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { build } from "vite";

import { memoryFiles } from "../dist/demo-files.js";
import { demo } from "../dist/demo-vite.js";
import { answerPage } from "../dist/demo-worker.js";

/** Calls fs as Go does: the answer, or the error's code. */
function client(room) {
  const files = memoryFiles(room);
  const call = (name, ...args) => {
    let out;
    files[name](...args, (err, value) => (out = err ? err.code : value));
    return out;
  };
  return { call, constants: files.constants, files };
}

test("a file reads back what was written, by position and at the end", () => {
  const { call, constants: c } = client();
  call("mkdir", "/data", 0o700);
  const fd = call("open", "/data/a", c.O_CREAT | c.O_RDWR, 0o600);
  const hello = new TextEncoder().encode("hello");
  assert.equal(call("write", fd, hello, 0, 5, null), 5);
  assert.equal(call("write", fd, hello, 0, 5, 3), 5);
  const buf = new Uint8Array(20);
  assert.equal(call("read", fd, buf, 0, 20, 0), 8);
  assert.equal(new TextDecoder().decode(buf.subarray(0, 8)), "helhello");
  assert.equal(call("stat", "/data/a").size, 8);
});

test("what is missing, there already or not empty is refused as Node does", () => {
  const { call, constants: c } = client();
  assert.equal(call("stat", "/no"), "ENOENT");
  assert.equal(call("open", "/no/a", c.O_CREAT, 0o600), "ENOENT");
  call("mkdir", "/d", 0o700);
  assert.equal(call("mkdir", "/d", 0o700), "EEXIST");
  call("open", "/d/a", c.O_CREAT, 0o600);
  assert.equal(call("open", "/d/a", c.O_CREAT | c.O_EXCL, 0o600), "EEXIST");
  assert.equal(call("rmdir", "/d"), "ENOTEMPTY");
  call("rename", "/d", "/e");
  assert.deepEqual(call("readdir", "/e"), ["a"]);
  call("unlink", "/e/a");
  assert.deepEqual(call("readdir", "/e"), []);
});

test("a link is the same file under another name, and never replaces one", () => {
  const { call, constants: c } = client();
  const fd = call("open", "/a", c.O_CREAT | c.O_RDWR, 0o600);
  call("link", "/a", "/b");
  call("write", fd, new Uint8Array(3), 0, 3, null);
  call("unlink", "/a");
  assert.equal(call("stat", "/b").size, 3);
  call("open", "/c", c.O_CREAT, 0o600);
  assert.equal(call("link", "/b", "/c"), "EEXIST");
});

test("files put there have their folders and date, and the disk is full past its room", () => {
  const { call, constants: c, files } = client(10);
  files.put("/d/e/a", new Uint8Array(6), 1234);
  assert.deepEqual(call("readdir", "/d/e"), ["a"]);
  assert.equal(call("stat", "/d/e/a").mtimeMs, 1234);
  call("link", "/d/e/a", "/b");
  assert.equal(files.free(), 4);
  const fd = call("open", "/c", c.O_CREAT | c.O_RDWR, 0o600);
  assert.equal(call("write", fd, new Uint8Array(5), 0, 5, null), "ENOSPC");
  assert.equal(call("write", fd, new Uint8Array(4), 0, 4, null), 4);
});

test("the worker says it is ready, answers requests and its app's own messages, and says when one fails", async (t) => {
  const told = [];
  const worker = new EventTarget();
  for (const [name, value] of Object.entries({ postMessage: (m) => told.push(m), addEventListener: worker.addEventListener.bind(worker) })) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => (before ? Object.defineProperty(globalThis, name, before) : delete globalThis[name]));
  }
  t.mock.method(console, "error", () => {});
  const handle = async (method, url, _headers, body) => {
    if (url === "/broken") throw new Error("broken");
    return { status: 200, headers: [], body: new TextEncoder().encode(`${method} ${url} ${body.length}`) };
  };
  answerPage(Promise.resolve(handle), async (data) => data.double * 2);
  const send = (data) =>
    new Promise((resolve) => {
      const port = { postMessage: resolve };
      worker.dispatchEvent(Object.assign(new Event("message"), { data, ports: [port] }));
    });
  const answer = await send({ method: "GET", url: "/api/a", headers: [], body: new ArrayBuffer(3) });
  assert.equal(new TextDecoder().decode(answer.body), "GET /api/a 3");
  assert.deepEqual(await send({ double: 4 }), { done: 8 });
  assert.equal(await send({ method: "GET", url: "/broken", headers: [], body: new ArrayBuffer(0) }), null);
  assert.deepEqual(told, ["ready"]);
});

/** Builds an app with this index.html as its demo. */
async function built(t, html) {
  const root = mkdtempSync(path.resolve(import.meta.dirname, "../dist/.demo-"));
  t.after(() => rmSync(root, { recursive: true }));
  mkdirSync(path.join(root, "src/demo"), { recursive: true });
  writeFileSync(path.join(root, "index.html"), html);
  writeFileSync(path.join(root, "home.html"), html);
  writeFileSync(path.join(root, "src/demo/main.ts"), 'document.title = "demo";');
  await build({
    root,
    configFile: false,
    logLevel: "silent",
    build: { rolldownOptions: { input: { home: path.join(root, "home.html") } } },
    plugins: [demo({ id: "kipitapp", icon: "/icon.svg", light: { ink: "#123456", bar: "#234567" }, dark: { ink: "#fff", bar: "#345678", when: ".dark" } })],
  });
  return (file) => readFileSync(path.join(root, "pages/demo", file), "utf8");
}
const page = (head = "") => `<!doctype html><html><head><title>kipitapp</title>${head}</head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`;

test("the demo's page has the loading screen, stays out of search engines and isn't to install", async (t) => {
  const read = await built(t, page('<link rel="manifest" href="/manifest.json" />'));
  const html = read("index.html");
  assert.match(html, /<div class="demo-start">[\s\S]*<b>kipitapp<\/b>/);
  assert.match(html, /\.dark \.demo-start\{--ink:#fff;--bar:#345678;/);
  assert.match(html, /noindex/);
  assert.doesNotMatch(html, /manifest/);
  assert.match(html, /src="\/kipitapp\/demo\/assets\//);
  assert.throws(() => read("home.html"), "only index.html");
  const sw = read("demo-sw.js");
  assert.match(sw, /respondWith/);
  assert.doesNotMatch(sw, /\b(import|export)\b/, "a service worker isn't a module");
});

test("a page the demo can't start fails the build", async (t) => {
  await assert.rejects(built(t, page().replace("/src/main.tsx", "/src/other.tsx")), /isn't as the demo expects/);
});
