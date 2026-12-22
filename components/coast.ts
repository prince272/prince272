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

function flock(c: Brush, t: number, night: boolean) {
  // The flock banks over the rocks. The outer wing lags the shoulder,
  // folding a little during recovery and extending between wing beats.
  for (let i = 0; i < 4; i++) {
    const progress = unit(t / 18 + 0.26 - i * 0.055);
    const x = 1280 - progress * 610;
    const y =
      151 + sin(progress * turn + i * 0.55) * 34 + progress * 126 - i * 14;
    const beat = t * (3.4 + 0.13 * i) * turn + i * 2;
    const effort = 0.5 + 0.5 * sin(t * 1.8 + i);
    const elbow = -6 + effort * 5 * sin(beat);
    const tip = -3 + effort * 12 * sin(beat - 0.82);
    const span = 18 - effort * 3 * cos(beat);
    const size = [0.95, 0.7, 1.08, 0.56][i];
    c.save();
    c.globalAlpha = 0.92 * Math.min(1, progress * 7, (1 - progress) * 7);
    c.translate(x, y + sin(beat + 1) * effort + 6 * cos(t + i));
    c.rotate(0.17 * cos(t * 0.8 + i) - 0.14);
    c.scale(size, size);
    c.fillStyle = night ? "#ffdfac" : "#5d4430";
    c.beginPath();
    c.moveTo(-span, tip);
    c.quadraticCurveTo(-9, elbow - 5, 0, -1);
    c.quadraticCurveTo(8, elbow - 4, span, tip + 1);
    c.quadraticCurveTo(9, elbow, 2, 2);
    c.lineTo(-2, 2);
    c.quadraticCurveTo(-9, elbow, -span, tip);
    c.fill();
    c.strokeStyle = night ? "#fff4e0" : "#fffbeb";
    c.lineWidth = 1.15;
    c.beginPath();
    c.moveTo(-span, tip);
    c.quadraticCurveTo(-9, elbow - 5, 0, -1);
    c.quadraticCurveTo(8, elbow - 4, span, tip + 1);
    c.stroke();
    c.restore();
  }
}

function surf(c: Brush, t: number, night: boolean) {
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
  for (let i = 0; i < 128; i++) {
    const depth = noise(i + 32) ** 1.3;
    const phase = t * (1.5 + noise(i + 386) * 2.2) + i;
    const x = 205 + noise(i) * 965 + sin(phase) * 6;
    const y = 493 + 103 * depth + sin(phase * 0.67) * 2;
    const shine = (cos(phase) * 0.5 + 0.5) ** 4;
    if (shine < 0.04) continue;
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
    for (let i = 0; i < 78; i++) {
      const x = x0 + i * 9.5,
        y = wave(x);
      const strength =
        Math.sin(PI * age) * (0.58 + 0.37 * sin(x * 0.05 + t * 2.3));
      c.globalAlpha = strength * (night ? 0.48 : 0.82);
      c.lineWidth = 0.8 + 2.5 * rise;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 10, wave(x + 10));
      c.stroke();
      c.globalAlpha = strength * 0.35;
      c.lineWidth = 1 + rise * 4;
      const offset = 2 + noise(i) * 6;
      c.beginPath();
      c.moveTo(x, y + offset);
      c.lineTo(x + 7, wave(x + 7) + offset);
      c.stroke();
    }
  }
  c.restore();
  // Short, staggered arcs of spray where swells meet the breakwater.
  c.fillStyle = night ? "#ffd594" : "#fffdf6";
  for (let i = 0; i < 64; i++) {
    const group = i % 3;
    const age = unit((t - group * 0.25 - noise(i) * 0.36) / 4.1);
    if (age > 0.37) continue;
    const u = age / 0.37;
    const x =
      582 + group * 63 + noise(i + 57) * 28 + (noise(i + 88) - 0.68) * 52 * u;
    const y = 501 + group * 3 - 4 * u * (1 - u) * (5 + 22 * noise(i));
    c.globalAlpha = (1 - u) * 0.85;
    const radius = 1.1 + noise(i + 16) * 2.5;
    c.fillRect(x, y, radius, radius * 0.75);
  }
  c.globalAlpha = 1;
}

export function coastScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  const host = canvas.parentElement;
  if (!context || !host) return;
  const c = context,
    coast = host;
  let elapsed = 0,
    frame = 0,
    last = 0;
  let night = false;
  function render() {
    c.save();
    c.resetTransform();
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.restore();
    beacon(c, elapsed, night);
    flock(c, elapsed, night);
    surf(c, elapsed, night);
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
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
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
    c.setTransform(
      density * ratio,
      0,
      0,
      density * ratio,
      dx * density,
      dy * density,
    );
    render();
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
    const active =
      root.dataset.motion === "running" &&
      coast.hasAttribute("data-motion-visible") &&
      !document.hidden;
    night = root.classList.contains("dark");
    if (!active) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    render();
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
  sync();
  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    changes.disconnect();
    document.removeEventListener("visibilitychange", sync);
  };
}
