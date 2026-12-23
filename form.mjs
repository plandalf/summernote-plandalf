import register from "summernote-plandalf";
import { render } from "summernote-plandalf/server";
import { shopForm } from "summernote-plandalf/settings";
import { settings, markup, pages } from "./pages.mjs";
register(window.jQuery);
// Bootstrap 5 adds its jQuery plugins when the page is ready.
window.jQuery(() => {
  const editor = window
    .jQuery("article")
    .html(markup(pages.buy))
    .summernote({
      toolbar: [
        ["insert", ["plandalf"]],
        ["style", ["bold", "italic"]],
      ],
      height: 220,
    });
  shopForm(settings, (opts) => render(editor.summernote("code"), opts));
});
