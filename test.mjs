import "./checks.mjs";
import assert from "node:assert/strict";
import sanitize from "sanitize-html";
import { render } from "summernote-plandalf/server";
import { pages, markup } from "./pages.mjs";
const tag = markup(pages.buy);
const filtered = sanitize(tag, { allowedAttributes: { hr: ["title"] } });
assert.match(render(filtered), /data-plandalf-present/);
assert.equal(render(tag + tag).match(/<script/g).length, 1);
assert.throws(
  () => render('<hr title="plandalf-inline:%7B%7D">', {}, "sale.html"),
  /sale.html.*Checkout link/,
);
assert.throws(
  () => render('<hr title="plandalf-bad:foo">'),
  /plandalf-bad.*converter/,
);
assert.throws(() => render('<div data-plandalf-mount="a"></div>'));
assert.match(render("", { loadOnEveryPage: true }), /admin.plandalf.dev/);
assert.doesNotMatch(render('&lt;hr title="plandalf-buy:"&gt;'), /<script/);
console.log("filter, output and validation passed");
