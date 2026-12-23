const note =
  "Add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.";
const mode = ["Mode", { "": "Site default", live: "Live", test: "Test" }, note];
const link = [
  "Checkout link",
  null,
  "Paste a Checkout link or enter its slug.",
];
const timer = [
  "Timer slug",
  null,
  "Deadline timers need your shop’s own Plandalf host.",
];
const fields = {
  buy: {
    link,
    label: ["Button text"],
    frame: [
      "Opens as",
      {
        modal: "Centred box",
        slideout: "Panel from the side",
        bottom: "Sheet from the bottom",
        fullscreen: "Full screen",
      },
    ],
    size: [
      "Checkout size",
      {
        standard: "Standard",
        compact: "Compact",
        wide: "Wide",
        fullscreen: "Full screen",
      },
    ],
    timer,
    align: ["Alignment", { left: "Left", center: "Centre", right: "Right" }],
    css: [
      "CSS class",
      null,
      "The starter style is used until you enter your own class.",
    ],
    mode,
  },
  inline: { link, mode },
  timer: {
    timer,
    frame: [
      "Shows as",
      {
        inline: "In the page",
        bar: "Floating bar",
        banner: "Strip at the top of the page",
      },
    ],
  },
};
const descriptions = {
  buy: ["Plandalf Buy button", "Open a Checkout from a button."],
  inline: ["Plandalf inline Checkout", "Place a Checkout in the page."],
  timer: ["Plandalf Deadline timer", "Show the time left before a deadline."],
};
function settings({
  host = "admin.plandalf.dev",
  mode = "live",
  loadOnEveryPage = false,
} = {}) {
  if (
    typeof host !== "string" ||
    host.length > 253 ||
    !/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/i.test(host)
  )
    throw Error(
      "Invalid Plandalf host. Enter a subdomain like shop.plandalf.dev without https://.",
    );
  if (!["live", "test"].includes(mode))
    throw Error("Invalid Mode. Choose live or test.");
  if (typeof loadOnEveryPage !== "boolean")
    throw Error("Invalid loadOnEveryPage. Choose true or false.");
  return {
    mode,
    loadOnEveryPage,
    src: "https://" + host.toLowerCase() + "/js/plandalf-sdk.js",
  };
}
function defaults(kind) {
  return Object.fromEntries(
    Object.entries(fields[kind]).map(([key, [, choices]]) => [
      key,
      choices
        ? Object.keys(choices)[0]
        : { label: "Buy now", css: "plandalf-buy" }[key] || "",
    ]),
  );
}
function read(kind, values) {
  const result = {};
  for (const [key, [label, choices]] of Object.entries(fields[kind])) {
    let s = values[key];
    if (typeof s !== "string")
      throw Error("Invalid " + label + ". Enter text.");
    if (choices && !Object.hasOwn(choices, s))
      throw Error(
        "Invalid " +
          label +
          ". Choose " +
          Object.values(choices).join(", ") +
          ".",
      );
    if (key === "link" || key === "timer") {
      s = s.replace(/^(?:\s|&nbsp;)+|(?:\s|&nbsp;)+$/gi, "");
      if (key === "link" && /^https?:\/\/[^/?#\s]+\/[^\s]*$/i.test(s)) {
        try {
          const url = new URL(s);
          s =
            url.username || url.password
              ? ""
              : url.pathname.split("/").filter(Boolean).pop();
        } catch {
          s = "";
        }
      }
      if (
        !(key === "timer" && kind === "buy" && s === "") &&
        (!s || !/^[a-z0-9_-]+$/i.test(s))
      )
        throw Error(
          "Invalid " +
            label +
            ". Enter " +
            (key === "link" ? "a Checkout link or " : "") +
            "a slug like spring-sale.",
        );
    }
    if (key === "label" && !s.trim())
      throw Error("Missing Button text. Enter Buy now or another label.");
    result[key] = s;
  }
  return result;
}
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
function html(kind, p, shop) {
  if (kind === "timer")
    return `<div data-plandalf-promo="${p.timer}" data-plandalf-frame="${p.frame}"></div>`;
  const mode = p.mode || shop.mode;
  if (kind === "inline")
    return `<div data-plandalf-mount="${p.link}" data-plandalf-mode="${mode}" style="margin:1em 0;isolation:isolate;width:100%"></div>`;
  const css = p.css.trim() ? ' class="' + escape(p.css.trim()) + '"' : "";
  const starter =
    p.css.trim() === "plandalf-buy"
      ? "background:#12645e;color:#fff;font:inherit;font-weight:600;border:0;border-radius:4px;"
      : "";
  const timer = p.timer ? ' data-plandalf-apply-promo="' + p.timer + '"' : "";
  return `<div style="margin:1em 0;text-align:${p.align}"><button type="button"${css} style="${starter}float:none;width:auto;padding:.7em 1.2em;cursor:pointer" data-plandalf-present="${p.link}" data-plandalf-mode="${mode}" data-plandalf-frame="${p.frame}" data-plandalf-size="${p.size}"${timer}>${escape(p.label)}</button></div>`;
}
export { fields, descriptions, defaults, settings, read, html, escape, note };
export function element(kind, data, options = {}, file = "") {
  try {
    const shop = settings(options);
    return html(kind, read(kind, { ...defaults(kind), ...data }), shop);
  } catch (error) {
    throw Error((file + " " + error.message).trim());
  }
}
export function control(parent, key, [label, choices, help], value) {
  const row = document.createElement("label");
  row.style.cssText = "display:block;margin:1em 0;font:inherit";
  row.textContent = label;
  const input = document.createElement(choices ? "select" : "input");
  input.style.cssText =
    "display:block;width:100%;box-sizing:border-box;padding:.45em;font:inherit";
  input.name = key;
  if (choices)
    for (const [id, text] of Object.entries(choices))
      input.add(new Option(text, id));
  input.value = value;
  row.append(input);
  if (help) {
    const small = document.createElement("small");
    small.style.cssText =
      "display:block;color:#526264;font-weight:400;margin-top:.3em";
    small.textContent = help;
    row.append(small);
  }
  parent.append(row);
  return input;
}
export function publish(options, file, build) {
  try {
    const shop = settings(options);
    let used = shop.loadOnEveryPage;
    const body = build((kind, data) => {
      used = true;
      return element(kind, data, options);
    });
    return (
      body + (used ? '<script async src="' + shop.src + '"></script>' : "")
    );
  } catch (e) {
    throw Error(file + " " + e.message, { cause: e });
  }
}
export function unknown(type) {
  throw Error(
    "Unsupported block " +
      type +
      ". Pass a converter as the fourth argument to render.",
  );
}
export function encode(kind, props) {
  return "plandalf-" + kind + ":" + encodeURIComponent(JSON.stringify(props));
}
export function decode(value) {
  try {
    const result = JSON.parse(
      decodeURIComponent(value.slice(value.indexOf(":") + 1)),
    );
    if (!result || Array.isArray(result) || typeof result !== "object")
      throw Error();
    return result;
  } catch {
    throw Error(
      "Invalid Plandalf block. Enter the Checkout link or Timer slug again.",
    );
  }
}
