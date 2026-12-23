import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const phase = process.argv[2];
for (const [key, attr] of Object.entries({
  buy: "present",
  checkout: "mount",
  timer: "promo",
  plain: null,
  comment: null,
})) {
  const r = await fetch("http://127.0.0.1:19054/" + key);
  const body = await r.text();
  writeFileSync(phase + "-" + key + ".html", body);
  assert.equal(r.status, 200);
  assert(body.includes("Aperture School"));
  assert(
    body.includes(
      key === "comment" ? "&lt;button" : "Photography course · $249",
    ),
  );
  const doc = new JSDOM(body).window.document;
  const active = phase !== "remove" && attr;
  assert.equal(doc.scripts.length, active ? 1 : 0);
  if (active) {
    assert(doc.querySelector("[data-plandalf-" + attr + "]"));
    assert(
      body.includes(
        "https://webflow-review-studio.plandalf.dev/js/plandalf-sdk.js",
      ),
    );
    if (key !== "timer") assert(body.includes('data-plandalf-mode="test"'));
  } else
    assert(
      !doc.querySelector("button,[data-plandalf-mount],[data-plandalf-promo]"),
    );
}
console.log(phase, "5 pages passed");
