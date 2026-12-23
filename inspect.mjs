import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
for (const path of ["/editor", "/editor-bs5"]) {
  const dom = await JSDOM.fromURL("http://127.0.0.1:19054" + path, {
    resources: "usable",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(w) {
      w.HTMLCanvasElement.prototype.getContext = () => ({
        measureText: () => ({ width: 10 }),
      });
      w.document.execCommand = () => true;
      w.document.queryCommandState = () => false;
      w.document.queryCommandSupported = () => true;
      w.document.queryCommandValue = () => "";
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
      };
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false;
      };
    },
  });
  const w = dom.window,
    d = w.document;
  await new Promise((resolve) => w.addEventListener("load", resolve));
  await new Promise((resolve) => setTimeout(resolve, 300));
  const q = (s) => d.querySelector(s);
  const shop = q("#shop");
  shop.elements.host.value = "bad";
  shop.requestSubmit();
  assert.match(q("pre").textContent, /host/);
  shop.elements.host.value = "mine.plandalf.dev";
  shop.elements.mode.value = "live";
  shop.requestSubmit();
  await Promise.resolve();
  assert.match(q("pre").textContent, /mine.plandalf.dev/);
  assert.match(q("pre").textContent, /mode="live"/);
  const root = q(".note-editable");
  for (const [i, kind] of ["buy", "inline", "timer"].entries()) {
    root.querySelector("hr").click();
    root.dispatchEvent(
      new w.KeyboardEvent("keydown", {
        key: i ? "Delete" : "Backspace",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert(!root.querySelector("hr"));
    root.focus();
    const menu = [...d.querySelectorAll(".note-toolbar button")].find(
      (b) => b.textContent.trim() === "Plandalf",
    );
    menu.click();
    d.querySelectorAll("dialog button")[i].click();
    const f = q("dialog form");
    f.requestSubmit();
    assert.match(q("[role=alert]").textContent, /Invalid/);
    f.elements[0].value = "sale";
    f.requestSubmit();
    assert.match(
      root.querySelector("hr").title,
      new RegExp("^plandalf-" + kind + ":"),
    );
  }
  console.log(path, "settings, menu, validation, removal and insertion passed");
  w.close();
}
