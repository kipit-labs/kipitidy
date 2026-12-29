// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

const { numberOnly } = await import("../dist/number-only.js");

/** What reaches the field when `text` is typed in one go, or pasted. */
function enter(how, text, props = { type: "number" }) {
  let entered = text;
  globalThis.document = { execCommand: (_, __, clean) => (entered = clean) };
  const event = { data: text, clipboardData: { getData: () => text }, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; entered = ""; } };
  numberOnly(props)[how]?.(event);
  return entered;
}

test("letters never reach a number field", () => {
  for (const text of ["y", "e", " ", "+"]) assert.equal(enter("onBeforeInput", text), "", text);
  for (const text of ["ygygyd", "20 GB", "1e3"]) assert.equal(enter("onPaste", text), "", text);
});

test("numbers do, pasted with spaces too", () => {
  for (const text of ["2", ".", ",", "-"]) assert.equal(enter("onBeforeInput", text), text);
  for (const [text, want] of [["20", "20"], ["-1.5", "-1.5"], [" 20\n", "20"], ["1 000", "1000"]]) assert.equal(enter("onPaste", text), want);
});

test("no minus where the minimum is positive", () => {
  assert.equal(enter("onBeforeInput", "-", { type: "number", min: 0 }), "");
  assert.equal(enter("onBeforeInput", "-", { type: "number", min: "-5" }), "-");
});

test("other fields take anything", () => assert.equal(enter("onBeforeInput", "y", { type: "text" }), "y"));

test("the caller's own handlers still run, and can refuse first", () => {
  const seen = [];
  const refuse = (e) => (seen.push(e.data), e.preventDefault());
  assert.equal(enter("onBeforeInput", "2", { type: "number", onBeforeInput: refuse }), "");
  assert.equal(enter("onPaste", "1 000", { type: "number", onPaste: refuse }), "");
  assert.deepEqual(seen, ["2", "1 000"]);
});
