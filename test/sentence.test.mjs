// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

const { Sentence, SentenceInput } = await import("../dist/sentence.js");
const render = (props, field) => renderToString(h(Sentence, props, "Keep ", h(SentenceInput, { "aria-label": "Copies", ...field }), "."));
const describing = (html) => (html.match(/aria-describedby="([^"]+)"/)?.[1].split(" ") ?? []).map((id) => html.match(new RegExp(`id="${id}"[^>]*>([^<]*)<`))[1]);

test("a field is described by why it's refused, then by the sentence's help", () => {
  const html = render({ description: "Empty keeps all." }, { error: "At least 1." });
  assert.deepEqual(describing(html), ["At least 1.", "Empty keeps all."]);
  assert.match(html, /aria-invalid="true"/);
});

test("nothing to describe, no dangling id", () => assert.deepEqual(describing(render({}, {})), []));
