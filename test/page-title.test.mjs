import assert from "node:assert/strict";
import { test } from "node:test";

import { setPageTitle } from "../dist/page-title.js";

test("the title keeps the parts it isn't given", () => {
  globalThis.document = { title: "" };
  setPageTitle({ app: "kipitchat" });
  assert.equal(document.title, "kipitchat");
  setPageTitle({ page: "general" });
  setPageTitle({ badge: "(3) " });
  assert.equal(document.title, "(3) general · kipitchat");
  setPageTitle({ page: "" });
  assert.equal(document.title, "(3) kipitchat");
});
