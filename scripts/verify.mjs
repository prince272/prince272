import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { education } from "../components/education.ts";
const f = JSON.parse(readFileSync("config/facts.json"));
const routes = [
  "/",
  "/cv",
  "/certificates",
  ...f.projects.map((p) => "/work/" + p.slug),
];
const pages = Object.fromEntries(
  routes.map((route) => [
    route,
    readFileSync(
      ".next/server/app" + (route === "/" ? "/index" : route) + ".html",
      "utf8",
    ),
  ]),
);
const certificates = new Set();
for (const { slug } of f.certificates) {
  const base = "/images/certificates/" + slug;
  certificates.add(base + ".webp");
  for (const suffix of [".webp", "-thumb.webp"]) {
    const path = base + suffix;
    const attr = suffix === ".webp" ? "href" : "src";
    assert(pages["/certificates"].includes(`${attr}="${path}"`), path);
    const bytes = readFileSync("public" + path);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF", path);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", path);
  }
}
for (const [path, html] of Object.entries(pages)) {
  assert(
    html.includes('rel="canonical" href="' + f.url + path + '"') ||
      (path === "/" && html.includes('rel="canonical" href="' + f.url + '"')),
    path,
  );
  for (const [, href] of html.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
    const u = new URL(href, f.url + path);
    if (u.origin !== f.url || u.pathname === f.cv) continue;
    if (certificates.has(u.pathname)) continue;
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
for (const c of f.certificates.filter((item) => item.showOnCV)) {
  for (const path of ["/", "/cv"]) {
    assert(pages[path].includes(`href="/certificates#${c.slug}"`), path);
  }
}
for (const p of f.projects.filter((item) => item.implementation)) {
  assert(pages["/work/" + p.slug].includes(`href="${p.implementation.url}"`));
}
// Check the rendered copy, excluding serialized data and metadata.
const cvText = pages["/cv"]
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
  .split("<main")[1]
  .split("</main>")[0]
  .replace(/<[^>]+>/g, " ")
  .replaceAll("&amp;", "&")
  .replaceAll("&#x27;", "'")
  .replaceAll("&quot;", '"')
  .replace(/\s+/g, " ");
for (const phrase of [
  f.name,
  f.role,
  f.location,
  f.email,
  ...f.experience.flatMap((job) => [
    job.title,
    job.company,
    ...job.bullets,
    ...job.skills,
  ]),
  ...f.projects.flatMap((p) => [p.name, p.bullet, ...p.skills]),
  education(f.education),
  ...f.qualifications,
  f.award,
].filter(Boolean)) {
  assert(cvText.includes(phrase), "Missing CV content: " + phrase);
}
for (const href of [
  f.cv,
  "mailto:" + f.email,
  f.github,
  f.linkedin,
  ...f.projects.flatMap((p) => [p.proof, p.code]),
]) {
  for (const path of ["/", "/cv"])
    assert(
      pages[path].includes(`href="${href}"`),
      `Missing link on ${path}: ${href}`,
    );
}
// Measure the actual static entry point, not every chunk in .next. Separate
// project demos and legacy-browser polyfills do not load on a modern homepage.
const scripts = new Set();
for (const [, tag, file] of pages["/"].matchAll(
  /(<script\b[^>]*?\bsrc="\/_next\/(static\/[\w./-]+\.js)"[^>]*>)/gi,
)) {
  if (!/\bnomodule\b/i.test(tag)) scripts.add(file);
}
assert(
  scripts.size,
  "No homepage scripts found. Check the build output format.",
);
let initialJS = 0;
for (const file of scripts) {
  const source = readFileSync(".next/" + file);
  initialJS += gzipSync(source).length;
}
console.log(`Homepage JS: ${initialJS} bytes compressed`);
assert(
  initialJS <= 170 * 1024,
  "Homepage scripts exceed the 170 KiB gzip budget",
);
console.log(
  "Verified " +
    routes.length +
    " static pages, education, canonical URLs and internal links.",
);
