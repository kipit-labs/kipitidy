import assert from "node:assert/strict"
import { test } from "node:test"

import { splitLabel } from "../dist/confirm-name.js"

test("splits a label around the name it quotes", () => {
  assert.deepEqual(splitLabel('Type "acme" to confirm', "acme"), ["Type", "to confirm"])
  assert.deepEqual(splitLabel("Tapez « Book club » pour confirmer", "Book club"), ["Tapez", "pour confirmer"])
  assert.deepEqual(splitLabel('Type "a.*(b" to confirm', "a.*(b"), ["Type", "to confirm"])
})

test("a name that is also a word of the label isn't taken for it", () => {
  assert.deepEqual(splitLabel('Type "to" to confirm', "to"), ["Type", "to confirm"])
  assert.deepEqual(splitLabel("Type its name to confirm", "name"), ["Type its name to confirm", ""])
})
