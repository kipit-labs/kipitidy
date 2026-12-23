import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

import { FileName } from "../dist/file-name.js";

/** The parts that show: the one that is cut, and the extension kept after it. */
const parts = (name) => [...renderToString(createElement(FileName, { name })).matchAll(/<span class="[^"]*">([^<]+)<\/span>/g)].map((m) => m[1]);

test("a file's name keeps its extension apart from what is cut", () => {
  assert.deepEqual(parts("Concert, full set.mkv"), ["Concert, full set", ".mkv"]);
  assert.deepEqual(parts("films/v1.2/README"), ["films/v1.2/README"]);
  assert.deepEqual(parts("films/.hidden"), ["films/.hidden"]);
});
