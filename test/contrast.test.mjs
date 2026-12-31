// Runs on dist/, in plain Node: `pnpm build && pnpm test`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { classes, contrast, over, token } from "./kit.mjs";

const { Button } = await import("../dist/button.js");
const { Callout } = await import("../dist/callout.js");
const AA = 4.5;
const opacity = (cls, prefix) => Number(cls.find((c) => c.startsWith(`${prefix}bg-destructive/`)).split("/")[1]) / 100;
const readable = (a, b, what) => assert.ok(contrast(a, b) >= AA, `${what}: ${contrast(a, b).toFixed(2)}:1`);

for (const theme of ["light", "dark"]) {
  const red = token(theme, "destructive");
  const popover = token(theme, "popover");
  // A dialog's footer: half of muted over the popover.
  const surfaces = { background: token(theme, "background"), card: token(theme, "card"), footer: over(token(theme, "muted"), popover, 0.5) };
  const white = [1, 1, 1];

  test(`${theme}: destructive text and pale buttons are readable, hovered too`, () => {
    const c = classes(Button, { variant: "destructive" });
    assert.ok(c.includes("text-destructive") && !c.some((x) => /^dark:.*bg-destructive/.test(x)), "one scheme for both themes");
    for (const [name, under] of Object.entries(surfaces)) {
      readable(red, under, `text on ${name}`);
      for (const state of ["", "hover:"]) readable(red, over(red, under, opacity(c, state)), `${state || "at rest"} on ${name}`);
    }
  });

  test(`${theme}: a callout's coloured title is readable`, () => {
    for (const [tone, name] of [["warning", "warning"], ["danger", "destructive"]]) {
      const c = classes(Callout, { tone, title: "Goes offline", icon: () => null });
      const share = Number(c.find((x) => x.includes(`h3]:bg-${name}/`)).split("/")[1]) / 100;
      for (const under of [popover, surfaces.background, surfaces.card]) readable(token(theme, name), over(token(theme, name), under, share), tone);
    }
  });

  test(`${theme}: the solid destructive button of ConfirmDialog is readable`, () => {
    assert.match(readFileSync(new URL("../dist/confirm-dialog.js", import.meta.url), "utf8"), /bg-destructive text-white [^"]*dark:text-background/);
    readable(theme === "dark" ? token(theme, "background") : white, red, "solid");
  });
}

test("light: a selected row shows on its background and isn't a hovered one", () => {
  const [accent, muted] = [token("light", "accent"), token("light", "muted")];
  assert.ok(contrast(accent, token("light", "background")) >= 1.2);
  assert.ok(contrast(accent, muted) >= 1.1);
  assert.ok(contrast(token("light", "sidebar-accent"), token("light", "sidebar")) >= 1.15);
});
