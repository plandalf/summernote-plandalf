import { control, note, settings } from "./shared.js";
export function shopForm(
  config,
  preview,
  form = document.querySelector("#shop"),
  result = document.querySelector("pre"),
) {
  control(
    form,
    "host",
    [
      "Plandalf host",
      null,
      "Deadline timers need your shop’s own Plandalf host.",
    ],
    config.host,
  );
  control(
    form,
    "mode",
    ["Mode", { live: "Live", test: "Test" }, note],
    config.mode,
  );
  control(
    form,
    "load",
    ["Load on every page", { no: "No", yes: "Yes" }],
    config.loadOnEveryPage ? "yes" : "no",
  );
  const button = document.createElement("button");
  button.textContent = "Check page HTML";
  form.append(button);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const { host, mode, load } = Object.fromEntries(new window.FormData(form));
    const options = { host, mode, loadOnEveryPage: load === "yes" };
    try {
      settings(options);
      result.textContent = await preview(options);
    } catch (err) {
      result.textContent = err.message;
    }
  };
}
