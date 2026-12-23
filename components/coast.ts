// All positions are in the painter's 1500 × 600 composition. The phone
// export is a right-hand crop of the same picture, not a scaled viewport.
type Brush = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
const turn = 2 * PI;
const unit = (v: number) => v - Math.floor(v);
const noise = (i: number) => unit(sin(731 * i + 23) * 13571);
const lightX = 1140,
  lightY = 140;

function beacon(c: Brush, t: number, night: boolean) {
  // Project the rotating lens onto the coast. It appears brightest when the
  // lamp faces the viewer; the beam narrows as it turns away.
  const bearing = (t * turn) / 8.6 - 1.38;
  const side = sin(bearing),
    facing = cos(bearing);
  const flash = Math.pow(Math.max(0, facing), 12);
  c.save();
  c.translate(lightX, lightY);
  if (night) {
    const reach = 470 * side;
    const w = 15 + 52 * Math.abs(side);
    const drop = 25 * facing + 11;
    const cone = c.createLinearGradient(0, 0, reach, drop);
    cone.addColorStop(0, "rgba(255,217,135,.55)");
    cone.addColorStop(0.42, "rgba(255,217,154,.2)");
    cone.addColorStop(1, "rgba(255,213,153,0)");
    c.fillStyle = cone;
    c.globalAlpha = (0.5 + 0.38 * facing) * Math.min(1, Math.abs(side) * 4);
    c.beginPath();
    c.moveTo(0, -6);
    c.lineTo(reach, drop - w);
    c.lineTo(reach, drop + w);
    c.lineTo(0, 6);
    c.fill();
  }
  const radius = (night ? 65 : 35) + flash * 46;
  const halo = c.createRadialGradient(0, 0, 0, 0, 0, radius);
  halo.addColorStop(0, "#fffde7");
  halo.addColorStop(0.11, "rgba(255,218,130,.9)");
  halo.addColorStop(0.41, "rgba(255,173,52,.28)");
  halo.addColorStop(1, "rgba(255,160,45,0)");
  c.fillStyle = halo;
  c.globalAlpha = (night ? 0.41 : 0.11) + flash * 0.58;
  c.fillRect(-radius, -radius, radius * 2, radius * 2);
  c.fillStyle = "#fff8c8";
  c.globalAlpha = (night ? 0.62 : 0.25) + flash * 0.35;
  c.fillRect(15 * side - 1, -8, 2 + flash * 6, 16);
  c.restore();
}

// Project each bird separately. A turn is wider at the outer wing, and the
// wingtip follows the shoulder through the stroke. Long glides separate the
// bursts of flapping. Keep the flight paths clear of the reading column.
const flights = [
  { phase: 0.24, height: 182, size: 0.89, period: 14 },
  { phase: 0.14, height: 157, size: 0.66, period: 14.6 },
  { phase: 0.62, height: 205, size: 1.04, period: 12.8 },
  { phase: 0.73, height: 140, size: 0.64, period: 16.3 },
  { phase: 0.49, height: 116, size: 0.49, period: 17.4 },
  { phase: 0.09, height: 235, size: 0.57, period: 16.1 },
];

function flock(c: Brush, t: number, night: boolean, limit: number) {
  for (const [i, bird] of flights.entries()) {
    const p = unit(t / bird.period + bird.phase);
    const x = 1320 - (1320 - limit) * p;
    const y = bird.height + sin(p * turn + i * 0.82) * 36 + p * 51;
    const beat = t * (2.65 + bird.size * 0.44) * turn + i * 1.7;
    const effort = 0.1 + 0.9 * Math.max(0, sin(t * 1.7 + i * 3)) ** 2;
    const bend = effort * sin(beat);
    const tip = effort * sin(beat - 0.93);
    const bank = 0.27 * sin(p * turn + i * 0.4) + 0.1 * cos(t * 0.84 + i);
    c.save();
    c.globalAlpha = (0.64 + bird.size * 0.28) * Math.min(1, p * 9, (1 - p) * 9);
    c.translate(x, y + sin(beat + 1) * effort + 5 * cos(t + i));
    c.rotate(bank);
    c.scale(bird.size, bird.size);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side * (1 + bank * side * 0.48), 1);
      const elbow = -6.4 + bend * 7;
      const wing = 20 - 2.1 * cos(beat) * effort;
      const feather = -2 + tip * 15 + side * bank * 5;
      c.beginPath();
      c.moveTo(-0.5, 1);
      c.quadraticCurveTo(7, elbow - 3, 11, elbow);
      c.quadraticCurveTo(15, elbow + 0.35, wing, feather);
      c.quadraticCurveTo(11, elbow + 2, 9, elbow + 3.4);
      c.lineTo(2, 3);
      c.lineTo(-0.5, 2);
      c.closePath();
      c.fillStyle = night ? "#f1c48a" : "#825735";
      c.fill();
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(7, elbow - 3, 11, elbow);
      c.quadraticCurveTo(15, elbow + 0.35, wing, feather);
      c.strokeStyle = night ? "#fff3d6" : "#ffedd3";
      c.lineWidth = 1.5;
      c.stroke();
      c.beginPath();
      c.moveTo(wing, feather);
      c.lineTo(wing - 4, feather * 0.55 + elbow * 0.45);
      c.strokeStyle = night ? "#996944" : "#51321f";
      c.lineWidth = 1;
      c.stroke();
      c.restore();
    }
    c.fillStyle = night ? "#ffe8bf" : "#653815";
    c.beginPath();
    c.ellipse(0, 1.35, 2.2, 1.85, 0, 0, turn);
    c.fill();
    c.restore();
  }
}

// These positions and speeds are fixed for the lifetime of the painting.
function surfSamples() {
  return {
    glints: Array.from({ length: 128 }, (_, i) => ({
      depth: noise(i + 32) ** 1.3,
      speed: 1.5 + noise(i + 386) * 2.2,
      x: 205 + noise(i) * 965,
    })),
    foam: Array.from({ length: 78 }, (_, i) => 2 + noise(i) * 6),
    spray: Array.from({ length: 64 }, (_, i) => ({
      delay: (i % 3) * 0.25 + noise(i) * 0.36,
      x: 582 + (i % 3) * 63 + noise(i + 57) * 28,
      drift: (noise(i + 88) - 0.68) * 52,
      y: 501 + (i % 3) * 3,
      height: 5 + 22 * noise(i),
      radius: 1.1 + noise(i + 16) * 2.5,
    })),
  };
}

function surf(
  c: Brush,
  t: number,
  night: boolean,
  samples: ReturnType<typeof surfSamples>,
  left: number,
  right: number,
) {
  c.save();
  // Keep moving highlights below the rock line and clear of the beached boats.
  c.beginPath();
  c.moveTo(0, 492);
  c.lineTo(561, 492);
  c.lineTo(660, 509);
  c.lineTo(949, 520);
  c.lineTo(1010, 529);
  c.lineTo(1090, 554);
  c.lineTo(1210, 560);
  c.lineTo(1130, 576);
  c.lineTo(815, 600);
  c.lineTo(0, 600);
  c.clip();
  c.lineCap = "round";
  c.strokeStyle = night ? "#ffcb73" : "#fffdf2";
  for (let i = 0; i < samples.glints.length; i++) {
    const point = samples.glints[i];
    if (point.x + 24 < left || point.x - 8 > right) continue;
    const phase = t * point.speed + i;
    const shine = (cos(phase) * 0.5 + 0.5) ** 4;
    if (shine < 0.04) continue;
    const depth = point.depth;
    const x = point.x + sin(phase) * 6;
    const y = 493 + 103 * depth + sin(phase * 0.67) * 2;
    c.globalAlpha = shine * (night ? 0.75 : 0.93);
    c.lineWidth = 0.65 + 1.9 * depth;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (3 + 12 * depth) * shine, y - 0.5);
    c.stroke();
  }
  // Perspective compresses crests near the horizon. Each surge slows,
  // spreads into a broken edge and retreats up the diagonal shoreline.
  for (let row = 0; row < 3; row++) {
    const age = unit(t / 8.2 + row / 3);
    const rise = Math.sin(age * PI * 0.82) ** 2;
    const x0 = 325 + rise * 105;
    const wave = (x: number) =>
      503 +
      rise * 99 +
      sin(x * 0.027 - t * 1.7) * 2 +
      2.4 * cos(x * 0.06 + t) -
      Math.max(0, x - 470) * rise * 0.094;
    // On phones most of each crest lies outside the right-hand crop. Include
    // the segment length and round caps at both edges so no seam appears.
    const first = Math.max(0, Math.ceil((left - x0 - 14) / 9.5));
    const end = Math.min(
      samples.foam.length,
      Math.ceil((right - x0 + 4) / 9.5),
    );
    const fade = sin(PI * age);
    for (let i = first; i < end; i++) {
      const x = x0 + i * 9.5,
        y = wave(x);
      const strength = fade * (0.58 + 0.37 * sin(x * 0.05 + t * 2.3));
      c.globalAlpha = strength * (night ? 0.48 : 0.82);
      c.lineWidth = 0.8 + 2.5 * rise;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 10, wave(x + 10));
      c.stroke();
      c.globalAlpha = strength * 0.35;
      c.lineWidth = 1 + rise * 4;
      const offset = samples.foam[i];
      c.beginPath();
      c.moveTo(x, y + offset);
      c.lineTo(x + 7, wave(x + 7) + offset);
      c.stroke();
    }
  }
  c.restore();
  // Short, staggered arcs of spray where swells meet the breakwater.
  c.fillStyle = night ? "#ffd594" : "#fffdf6";
  for (const drop of samples.spray) {
    const age = unit((t - drop.delay) / 4.1);
    if (age > 0.37) continue;
    const u = age / 0.37;
    const x = drop.x + drop.drift * u;
    if (x + drop.radius < left || x > right) continue;
    const y = drop.y - 4 * u * (1 - u) * drop.height;
    c.globalAlpha = (1 - u) * 0.85;
    c.fillRect(x, y, drop.radius, drop.radius * 0.75);
  }
  c.globalAlpha = 1;
}

export function coastScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  const host = canvas.parentElement;
  if (!context || !host) return;
  const c = context,
    coast = host;
  const samples = surfSamples();
  let minX = 0,
    maxX = 1500;
  let elapsed = 0,
    frame = 0,
    last = 0;
  let night = false,
    limit = 800;
  let needsPaint = true;
  function render() {
    needsPaint = false;
    c.save();
    c.resetTransform();
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.restore();
    beacon(c, elapsed, night);
    flock(c, elapsed, night, limit);
    surf(c, elapsed, night, samples, minX, maxX);
  }
  function resize() {
    const w = coast.clientWidth,
      h = coast.clientHeight;
    if (!w || !h) return;
    // Clamp fill rate on high-DPI screens. CSS controls the original art.
    const density = Math.min(
      window.devicePixelRatio,
      1.25,
      Math.sqrt(880000 / (w * h)),
    );
    const widthPx = Math.round(w * density);
    const heightPx = Math.round(h * density);
    if (canvas.width !== widthPx) canvas.width = widthPx;
    if (canvas.height !== heightPx) canvas.height = heightPx;
    const phone = matchMedia("(max-width: 760px)").matches;
    const left = phone ? (844 * 1500) / 1983 : 0;
    const width = 1500 - left;
    const ratio = matchMedia("(min-width: 1800px)").matches
      ? Math.max(1900, w) / width
      : Math.max(w / width, h / 600);
    const position = getComputedStyle(coast)
      .backgroundPosition.split(",")[0]
      .split(" ")
      .map(parseFloat);
    const dx = ((w - width * ratio) * position[0]) / 100 - left * ratio;
    const dy = ((h - 600 * ratio) * position[1]) / 100;
    minX = -dx / ratio;
    maxX = (w - dx) / ratio;
    // The clouds pass behind the skyline. Use the same crop and origin as
    // the beacon, but stay in CSS pixels regardless of the canvas density.
    coast.style.setProperty("--coast-unit", ratio + "px");
    coast.style.setProperty("--coast-left", dx + "px");
    coast.style.setProperty("--coast-top", dy + "px");
    limit = ((phone ? -15 : w * 0.55) - dx) / ratio;
    c.setTransform(
      density * ratio,
      0,
      0,
      density * ratio,
      dx * density,
      dy * density,
    );
    needsPaint = true;
    sync();
  }
  function tick(time: number) {
    frame = requestAnimationFrame(tick);
    if (time - last < 1000 / 30 - 1) return;
    elapsed += Math.min(0.16, (time - last) / 1000);
    last = time;
    render();
  }
  function sync() {
    const root = document.documentElement;
    const visible =
      coast.hasAttribute("data-motion-visible") && !document.hidden;
    const active = root.dataset.motion === "running" && visible;
    coast.toggleAttribute("data-clouds-moving", active);
    const dark = root.classList.contains("dark");
    if (dark !== night) {
      night = dark;
      needsPaint = true;
    }
    if (!active) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    // Leave the last frame intact on pause. Apply a changed theme or crop
    // once when visible, even if playback is still paused.
    if (visible && needsPaint) render();
  }
  const changes = new MutationObserver(sync);
  changes.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion", "class"],
  });
  changes.observe(coast, {
    attributes: true,
    attributeFilter: ["data-motion-visible"],
  });
  const sizes = new ResizeObserver(resize);
  sizes.observe(coast);
  document.addEventListener("visibilitychange", sync);
  resize();
  return () => {
    coast.removeAttribute("data-clouds-moving");
    cancelAnimationFrame(frame);
    sizes.disconnect();
    changes.disconnect();
    document.removeEventListener("visibilitychange", sync);
  };
}
