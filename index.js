import {
  fields,
  defaults,
  descriptions,
  control,
  encode,
  decode,
  read,
} from "./shared.js";

const selector = 'hr[title^="plandalf-"]';
const style = `
.note-editable hr[title^="plandalf-"]{display:block;opacity:1;cursor:pointer;background:#eef8f8;border:0;height:auto;padding:1em;color:#124e49}
.note-editable hr[title^="plandalf-buy:"]::after{content:"Plandalf Buy button"}
.note-editable hr[title^="plandalf-inline:"]::after{content:"Plandalf inline Checkout"}
.note-editable hr[title^="plandalf-timer:"]::after{content:"Plandalf Deadline timer"}
.note-editable .pd-selected{outline:2px solid teal}
dialog.pd-form{background:white;color:#18333a;font:16px/1.4 system-ui;white-space:normal;max-width:min(92vw,30em);width:100%;max-height:88vh;overflow:auto;border:1px solid #778;box-sizing:border-box;margin:auto;padding:1em}
dialog.pd-form input,dialog.pd-form select{background:white;color:inherit;border:1px solid #788;font:inherit}
dialog.pd-form button{font:inherit;padding:.4em;margin-right:.5em;white-space:normal;text-align:left}
dialog.pd-form [role=alert]{color:#942121}
`;
export default function register($) {
  $.summernote.plugins.plandalf = function (context) {
    const root = context.layoutInfo.editable[0];
    const dialog = document.createElement("dialog");
    dialog.className = "pd-form";
    const sheet = document.createElement("style");
    sheet.textContent = style;
    let selected = null;
    function clear() {
      selected?.classList.remove("pd-selected");
      if (selected?.className === "") selected.removeAttribute("class");
      selected = null;
    }
    function click(e) {
      clear();
      if (e.target.matches(selector)) {
        root.focus();
        selected = e.target;
        selected.classList.add("pd-selected");
        e.preventDefault();
      }
    }
    function keys(e) {
      if (!selected) return;
      if (["Backspace", "Delete"].includes(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        context.invoke("editor.beforeCommand");
        // Keep the caret where the element was, not at the start of the text.
        const next = selected.nextSibling;
        const previous = selected.previousSibling;
        selected.remove();
        if (!root.firstChild) root.innerHTML = "<p><br></p>";
        const range = document.createRange();
        if (previous && !previous.matches?.("hr")) {
          range.selectNodeContents(previous);
          range.collapse(false);
        } else if (next && !next.matches?.("hr")) {
          range.selectNodeContents(next);
          range.collapse(true);
        } else {
          if (previous || next) {
            const p = document.createElement("p");
            p.innerHTML = "<br>";
            if (next) next.before(p);
            else previous.after(p);
            range.setStart(p, 0);
          } else range.setStart(root.firstChild, 0);
        }
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        context.invoke("editor.setLastRange");
        clear();
        context.invoke("editor.afterCommand");
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopImmediatePropagation();
        edit(selected);
      } else clear();
    }
    function guard(e) {
      const transfer = e.clipboardData || e.dataTransfer;
      if (/plandalf-|<hr\b/i.test(transfer?.getData("text/html") || "")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        context.invoke("editor.insertText", transfer.getData("text/plain"));
      }
    }
    const handlers = {
      click,
      keydown: keys,
      dblclick: (e) => {
        if (e.target.matches(selector)) edit(e.target);
      },
      paste: guard,
      drop: guard,
    };
    this.initialize = () => {
      document.head.append(sheet);
      document.body.append(dialog);
      for (const [type, fn] of Object.entries(handlers))
        root.addEventListener(type, fn, true);
    };
    this.destroy = () => {
      clear();
      sheet.remove();
      dialog.remove();
      for (const [type, fn] of Object.entries(handlers))
        root.removeEventListener(type, fn, true);
    };
    function action(parent, label, fn) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.onclick = fn;
      parent.append(b);
      return b;
    }
    function edit(node) {
      const title = node.title;
      clear();
      const kind = title.split(":")[0].slice(9);
      if (Object.hasOwn(fields, kind)) form(kind, node);
    }
    function form(kind, node) {
      dialog.replaceChildren();
      const panel = document.createElement("form");
      dialog.append(panel);
      const heading = document.createElement("strong");
      heading.textContent = descriptions[kind][0];
      panel.append(heading);
      const error = document.createElement("p");
      error.setAttribute("role", "alert");
      let data = defaults(kind);
      if (node)
        try {
          Object.assign(data, decode(node.title));
        } catch (e) {
          error.textContent = e.message;
        }
      for (const [key, spec] of Object.entries(fields[kind]))
        control(panel, key, spec, data[key]);
      panel.append(error);
      const save = action(panel, node ? "Update" : "Insert", null);
      save.type = "submit";
      action(panel, "Cancel", () => dialog.close());
      panel.onsubmit = (e) => {
        e.preventDefault();
        try {
          const values = read(kind, Object.fromEntries(new FormData(panel)));
          const hr = document.createElement("hr");
          hr.title = encode(kind, values);
          dialog.close();
          if (node) {
            context.invoke("editor.beforeCommand");
            node.replaceWith(hr);
            context.invoke("editor.afterCommand");
          } else {
            context.invoke("editor.restoreRange");
            context.invoke("editor.insertNode", hr);
          }
        } catch (err) {
          error.textContent = err.message;
        }
      };
      if (!dialog.open) dialog.showModal();
      panel.elements[0].focus();
    }
    context.memo("button.plandalf", () =>
      $.summernote.ui
        .button({
          contents: "Plandalf",
          click: () => {
            clear();
            context.invoke("editor.saveRange");
            dialog.replaceChildren();
            for (const [kind, [name, desc]] of Object.entries(descriptions)) {
              action(dialog, name, () => form(kind));
              const p = document.createElement("p");
              p.textContent = desc;
              dialog.append(p);
            }
            action(dialog, "Cancel", () => dialog.close());
            dialog.showModal();
          },
        })
        .render(),
    );
  };
}
