import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { profile } from "./readme.mjs";
import { education } from "../components/education.ts";
const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const f = JSON.parse(read("config/facts.json"));
function validate(f) {
  const ids = new Set();
  for (const p of f.projects) {
    assert.match(p.slug, /^[a-z][a-z0-9-]*$/);
    assert(!ids.has(p.slug), "Duplicate project");
    ids.add(p.slug);
    for (const field of ["proof", "code", "extra"]) {
      assert(p[field], "Missing proof");
      const u = new URL(p[field]);
      assert(
        u.protocol === "https:" && !u.username && !u.password && !u.search,
      );
    }
    if (p.implementation) {
      assert(p.implementation.label.trim());
      const u = new URL(p.implementation.url);
      assert(u.protocol === "https:" && !u.username && !u.password);
    }
    for (const w of [640, 1200])
      assert(existsSync("public/images/" + p.slug + "-" + w + ".webp"));
    assert.match(p.date, /^\d{4}-(0[1-9]|1[012])$/);
    assert(p.date <= new Date().toISOString().slice(0, 7));
  }
  for (const j of f.experience) {
    for (const d of [j.start, j.end].filter(Boolean))
      assert.match(d, /^\d{4}-(0[1-9]|1[012])$/);
    assert(j.start && (!j.end || j.end >= j.start), "Invalid dates");
    for (const href of [j.proof, ...j.reports.map((report) => report.url)]) {
      const u = new URL(href);
      assert(u.protocol === "https:" && !u.username && !u.password);
    }
    assert(j.reports.length, "Missing company sources");
    for (const report of j.reports) {
      assert.match(report.published, /^\d{4}-(0[1-9]|1[012])$/);
      assert(report.published <= new Date().toISOString().slice(0, 7));
      assert(
        report.figures.length &&
          report.figures.every(
            ({ value, label }) => value.trim() && label.trim(),
          ),
      );
    }
    assert(j.overview.trim());
    for (const item of j.examples) {
      assert.match(item.date, /^\d{4}-(0[1-9]|1[0-2])$/);
      assert(
        item.date >= j.start &&
          item.date <= (j.end ?? new Date().toISOString().slice(0, 7)),
      );
      assert(item.skillFocus.trim() && item.detail.trim());
    }
    assert(j.contributions.length, "Missing work examples");
    const titles = new Set();
    for (const { title, detail } of j.contributions) {
      assert(title.trim() && detail.trim(), "Incomplete work example");
      assert(!titles.has(title), "Duplicate work example");
      titles.add(title);
    }
  }
  assert(existsSync("public" + f.cv));
  education(f.education);
}
test("facts, project proofs, assets and README agree", () => {
  validate(f);
  const actual = read("README.md");
  assert.equal(actual, profile(f));
  const words = actual.trim().split(/\s+/).length;
  assert(words >= 120 && words <= 200);
});
test("certificates have unique entries and reviewed public previews", () => {
  const files = new Set();
  const labels = new Set();
  for (const item of f.certificates) {
    assert.match(item.slug, /^[a-z][a-z0-9-]*$/);
    assert(item.title.trim() && item.issuer.trim() && item.category.trim());
    assert(
      Number.isInteger(item.year) && item.year <= new Date().getUTCFullYear(),
    );
    const key = [item.title, item.issuer, item.year].join("/");
    assert(!labels.has(key), "Duplicate certificate");
    labels.add(key);
    if (item.source) {
      const url = new URL(item.source.url);
      assert(url.protocol === "https:" && !url.username && !url.password);
      assert(item.source.label.trim());
    }
    for (const suffix of [".webp", "-thumb.webp"]) {
      const name = item.slug + suffix;
      assert(!files.has(name), "Duplicate certificate file");
      files.add(name);
    }
  }
  assert.deepEqual(files, new Set(readdirSync("public/images/certificates")));
});
test("reject duplicate projects, reversed employment and missing evidence", () => {
  for (const change of [
    (x) => x.projects.push(x.projects[0]),
    (x) => (x.experience[0].end = "2000-02"),
    (x) => (x.experience[0].examples[0].date = "2000-02"),
    (x) => (x.experience[0].contributions[0].detail = ""),
    (x) => (x.experience[0].reports[0].url = "file:///private"),
    (x) => (x.experience[0].reports[0].published = ""),
    (x) => (x.experience[0].reports[0].figures[0].label = ""),
    (x) => (x.projects[0].proof = ""),
  ]) {
    const copy = structuredClone(f);
    change(copy);
    assert.throws(() => validate(copy));
  }
});
test("education is explicit and dated only with evidence", () => {
  const current = {
    ...f.education,
    status: "in_progress",
    expectedOn: null,
    awardedOn: null,
    credentialUrl: null,
  };
  assert.match(education(current), /In progress\.$/);
  assert.doesNotMatch(education(current), /awarded|graduated|alumni/i);
  const previous = new Date(Date.now() - 365 * 86400000)
    .toISOString()
    .slice(0, 10);
  assert.match(
    education({ ...current, status: "awarded", awardedOn: previous }),
    /Awarded/,
  );
  assert.throws(() => education({ ...current, awardedOn: previous }));
  assert.throws(() => education({ ...current, status: "awarded" }));
});
test("no unfinished public copy, private records or geotag metadata", () => {
  for (const file of [
    "README.md",
    "config/facts.json",
    ...["app", "components"].flatMap((dir) =>
      readdirSync(dir, { recursive: true })
        .filter((s) => s.endsWith(".tsx"))
        .map((s) => dir + "/" + s),
    ),
  ])
    assert.doesNotMatch(
      read(file),
      /\b(?:lorem ipsum|TBD|TODO|FIXME|placeholder|coming soon)\b|localhost|student[ _-]?id|[a-z]:\\Users\\|BEGIN [A-Z ]*PRIVATE KEY/i,
    );
  for (const name of readdirSync("public", {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!name.isFile()) continue;
    const path = name.parentPath + "/" + name.name;
    assert.match(name.name, /\.(avif|webp|png|jpg|svg|pdf)$/);
    if (name.name.endsWith(".pdf")) assert.equal(name.name, f.cv.slice(1));
    else
      assert(
        !/Exif\x00\x00|GPSLatitude|GPSLongitude|student[ _-]?id|BEGIN PRIVATE KEY/i.test(
          readFileSync(path).toString("latin1"),
        ),
        name.name,
      );
  }
});
