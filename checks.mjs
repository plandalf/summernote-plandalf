import assert from "node:assert/strict";
import { element, settings, fields } from "./shared.js";
for (const host of [
  "plandalf.dev",
  "http://shop.plandalf.dev",
  "a.plandalf.dev.evil",
  "a.plandalf.dev/",
  "-a.plandalf.dev",
  "a..plandalf.dev",
])
  assert.throws(() => settings({ host }), /host/);
assert.throws(() => settings({ mode: "bad" }), /Mode/);
assert.throws(() => element("timer", { timer: "a b" }), /Timer slug/);
assert.throws(
  () => element("inline", {}, {}, "page.json"),
  /page.json.*Checkout link/,
);
for (const [kind, items] of Object.entries(fields))
  for (const [key, [, choices]] of Object.entries(items))
    if (choices) {
      const attrs = { link: "a", timer: "b" };
      for (const value of Object.keys(choices))
        element(kind, { ...attrs, [key]: value });
      assert.throws(() => element(kind, { ...attrs, [key]: '"><' }));
    }
const safe = element("buy", {
  link: " &nbsp;sale\n",
  css: 'x" onclick="',
  label: "<script>",
});
assert(
  !safe.includes("background") &&
    !safe.includes('onclick="') &&
    safe.includes("&lt;script&gt;"),
);
assert.match(element("buy", { link: "a" }), /background:#12645e/);
