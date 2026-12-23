export const settings = {
  host: "webflow-review-studio.plandalf.dev",
  mode: "test",
};
const link = "photography-course-bundle-ZJqYbR5lP36";
export const pages = {
  buy: { type: "plandalf-buy", options: { link, label: "Join for $249" } },
  checkout: { type: "plandalf-inline", options: { link } },
  timer: { type: "plandalf-timer", options: { timer: "spring" } },
  plain: null,
};
import { encode } from "./shared.js";
export function markup(item) {
  return item
    ? '<hr title="' + encode(item.type.slice(9), item.options) + '">'
    : "";
}
