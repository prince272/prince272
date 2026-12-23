import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { test } from "node:test";

const size = (name) => statSync("public/images/" + name).size;

test("mobile artwork stays under 64 KiB per theme, with WebP fallbacks", () => {
  for (const [scene, sky] of [
    ["accra", "day"],
    ["night", "night"],
  ]) {
    const assets = [scene + "-phone", "clouds-" + sky, "laptop-400"];
    const bytes =
      assets.reduce((total, name) => total + size(name + ".avif"), 0) +
      size("prince-192.webp") +
      size("cloud-window.svg");
    assert(bytes <= 64 * 1024, `${scene} mobile assets: ${bytes} bytes`);
    for (const name of [
      ...assets,
      "laptop-640",
      scene + "-1500",
      scene + "-1983",
    ]) {
      assert(size(name + ".avif") < size(name + ".webp"), name);
    }
  }
});

test("preloaded variable font stays under 36 KiB", () => {
  assert(statSync("app/fonts/inter-latin.woff2").size <= 36 * 1024);
});
