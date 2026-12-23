import { parseFragment, serializeOuter } from "parse5";
import { publish, fields, decode, unknown } from "./shared.js";
const standard = new Set(
  "p hr br h1 h2 h3 h4 h5 h6 strong em b i u s del ins a span blockquote pre code ul ol li figure figcaption img table thead tbody tfoot tr td th sub sup div mark small section article aside".split(
    " ",
  ),
);
export function render(
  data,
  options = {},
  file = "page.html",
  convert = unknown,
) {
  return publish(options, file, (emit) => {
    function visit(node) {
      if (!node.tagName) return serializeOuter(node);
      const title = node.attrs.find((a) => a.name === "title")?.value.trim();
      if (node.tagName === "hr" && title?.startsWith("plandalf-")) {
        const kind = title.split(":")[0].slice(9);
        if (!Object.hasOwn(fields, kind))
          return convert("plandalf-" + kind, node);
        return emit(kind, decode(title));
      }
      if (
        !standard.has(node.tagName) ||
        node.attrs.some((a) => a.name.startsWith("data-plandalf-"))
      )
        return convert(node.tagName, node);
      const empty = serializeOuter({ ...node, childNodes: [] });
      const end = empty.lastIndexOf("</");
      if (end < 0) return empty;
      return (
        empty.slice(0, end) +
        node.childNodes.map(visit).join("") +
        empty.slice(end)
      );
    }
    return parseFragment(data).childNodes.map(visit).join("");
  });
}
