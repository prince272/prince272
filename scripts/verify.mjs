import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { education } from "../components/education.ts";
const f = JSON.parse(readFileSync("config/facts.json"));
const routes = ["/", ...f.projects.map((p) => "/work/" + p.slug)];
const pages = Object.fromEntries(
  routes.map((route) => [
    route,
    readFileSync(
      ".next/server/app" + (route === "/" ? "/index" : route) + ".html",
      "utf8",
    ),
  ]),
);
for (const [path, html] of Object.entries(pages)) {
  assert(
    html.includes('rel="canonical" href="' + f.url + path + '"') ||
      (path === "/" && html.includes('rel="canonical" href="' + f.url + '"')),
    path,
  );
  for (const [, href] of html.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
    const u = new URL(href, f.url + path);
    if (u.origin !== f.url || u.pathname === f.cv) continue;
    assert(pages[u.pathname], "Unknown route " + href);
    if (u.hash)
      assert(
        pages[u.pathname].includes('id="' + u.hash.slice(1) + '"'),
        "Missing target " + href,
      );
  }
  if (f.education.status === "in_progress") {
    const text = html
      .replace(/<script(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<[^>]+>/g, " ");
    assert(
      !/alumniOf|graduated|bachelor[^.]{0,140}(awarded|conferred)/i.test(text),
      path,
    );
  }
}
assert(pages["/"].includes(education(f.education)));
console.log(
  "Verified " +
    routes.length +
    " static pages, education, canonical URLs and internal links.",
);
