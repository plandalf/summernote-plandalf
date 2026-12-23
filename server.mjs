import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { settings, pages, markup } from "./pages.mjs";
const installed = existsSync("node_modules/summernote-plandalf");
const plugin = installed ? await import("summernote-plandalf/server") : null;
const files = new Map();
for (const [key, item] of Object.entries(pages)) {
  files.set(
    "/" + key,
    "<p>Photography course · $249</p>" +
      (plugin
        ? plugin.render(markup(item), settings, "pages.mjs /" + key)
        : ""),
  );
}
files.set(
  "/comment",
  '<p>&lt;button data-plandalf-present=&quot;comment&quot;&gt; &lt;hr title="plandalf-buy:%7B%7D"&gt;</p>',
);
const layout =
  '<style>body{max-width:38em;margin:2em auto;padding:1em;font:16px/1.5 system-ui}pre{white-space:pre-wrap;overflow-wrap:anywhere}#shop button{padding:.5em;font:inherit}</style><form id="shop"></form><pre></pre><article></article>';
if (installed) {
  files.set(
    "/editor.js",
    buildSync({ entryPoints: ["form.mjs"], bundle: true, write: false })
      .outputFiles[0].text,
  );
  for (const ext of ["woff2", "woff", "ttf"])
    files.set(
      "/summernote/dist/font/summernote." + ext,
      readFileSync("node_modules/summernote/dist/font/summernote." + ext),
    );
  for (const skin of ["lite", "bs5"]) {
    const base = "summernote/dist/summernote-" + skin;
    const scripts = [
      "jquery/dist/jquery.js",
      ...(skin === "bs5"
        ? [
            "bootstrap/dist/css/bootstrap.css",
            "bootstrap/dist/js/bootstrap.bundle.js",
          ]
        : []),
      base + ".css",
      base + ".js",
    ];
    let tags = "";
    for (const name of scripts) {
      files.set("/" + name, readFileSync("node_modules/" + name));
      tags += name.endsWith(".css")
        ? '<link rel="stylesheet" href="/' + name + '">'
        : '<script src="/' + name + '"></script>';
    }
    files.set(
      skin === "lite" ? "/editor" : "/editor-bs5",
      tags + layout + '<script src="/editor.js"></script>',
    );
  }
}
createServer((req, res) => {
  const mime = req.url.endsWith(".css")
    ? "text/css"
    : req.url.endsWith(".js")
      ? "application/javascript"
      : "text/html";
  res.writeHead(files.has(req.url.split("?")[0]) ? 200 : 404, {
    "Content-Type": mime + ";charset=utf-8",
    "Cache-Control": "no-store",
  });
  if (mime === "text/html" && !req.url.includes("font/"))
    res.write(
      '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><h1>Aperture School</h1>',
    );
  res.end(files.get(req.url.split("?")[0]) || "Missing");
}).listen(19054, "127.0.0.1");
