import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { coastScene } from "../components/coast.ts";

test("each cover retains a static poster and all motion artwork is local", () => {
  const css = readFileSync("components/covers.css", "utf8");
  const { projects } = JSON.parse(readFileSync("config/facts.json"));
  for (const { slug } of projects) {
    for (const width of [640, 768, 1200])
      assert(existsSync("public/images/" + slug + "-" + width + ".webp"));
  }
  for (const [, url] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    assert.match(url, /^\/images\/[\w-]+\.webp$/);
    assert(existsSync("public" + url), url);
  }
});

test("the coast stops scheduling frames offscreen, while paused and on unmount", () => {
  const pending = new Set();
  const observers = [];
  const root = {
    dataset: { motion: "running" },
    classList: { contains: () => true },
  };
  const doc = new EventTarget();
  doc.documentElement = root;
  const observe = class {
    constructor(fn) {
      this.fn = fn;
    }
    observe() {
      if (!observers.includes(this)) observers.push(this);
    }
    disconnect() {
      observers.splice(observers.indexOf(this), 1);
    }
  };
  const stubs = {
    document: doc,
    window: { devicePixelRatio: 2 },
    MutationObserver: observe,
    ResizeObserver: observe,
    getComputedStyle: () => ({ backgroundPosition: "70% 50%" }),
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame(fn) {
      pending.add(fn);
      return fn;
    },
    cancelAnimationFrame(fn) {
      pending.delete(fn);
    },
  };
  let visible = false;
  const birds = [];
  const gradient = { addColorStop() {} };
  const brush = new Proxy(
    {
      clearRect() {
        birds.length = 0;
      },
      translate(x, y) {
        this.position = [x, y];
      },
      // Each gull draws its body in the local coordinate system of its wings.
      ellipse() {
        birds.push(this.position);
      },
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
    },
    { get: (obj, key) => obj[key] ?? (() => {}) },
  );
  const canvas = {
    getContext: () => brush,
    parentElement: {
      clientWidth: 1440,
      clientHeight: 720,
      hasAttribute: () => visible,
    },
  };
  Object.assign(globalThis, stubs);
  try {
    const stop = coastScene(canvas);
    assert(canvas.width * canvas.height <= 885000);
    assert.equal(pending.size, 0);
    const sync = observers[0].fn;
    visible = true;
    sync();
    sync();
    assert.equal(pending.size, 1);
    const previous = birds.slice();
    assert.equal(previous.length, 6);
    for (const callback of [...pending]) {
      pending.delete(callback);
      callback(performance.now() + 50);
    }
    assert.equal(birds.length, previous.length);
    for (const [index, [x, y]] of birds.entries()) {
      assert(Number.isFinite(x) && Number.isFinite(y));
      assert(x < previous[index][0], `Gull ${index + 1} did not advance`);
    }
    assert.equal(pending.size, 1);
    root.dataset.motion = "paused";
    sync();
    assert.equal(pending.size, 0);
    root.dataset.motion = "running";
    sync();
    assert.equal(pending.size, 1);
    doc.hidden = true;
    doc.dispatchEvent(new Event("visibilitychange"));
    assert.equal(pending.size, 0);
    doc.hidden = false;
    doc.dispatchEvent(new Event("visibilitychange"));
    assert.equal(pending.size, 1);
    visible = false;
    sync();
    assert.equal(pending.size, 0);
    visible = true;
    sync();
    stop();
    assert.equal(pending.size, 0);
    assert.equal(observers.length, 0);
    doc.dispatchEvent(new Event("visibilitychange"));
    assert.equal(pending.size, 0);
  } finally {
    for (const name of Object.keys(stubs)) delete globalThis[name];
  }
});
