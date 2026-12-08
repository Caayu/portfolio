// Controller of the Computational Core: camera, poses, choreography and callouts.
// It owns no DOM besides the canvas it is given; hero.js wires it to the page.
import { buildSculpture, BASE_ASSEMBLED, BASE_EXPLODED, LAYERS } from './sculpture.js';
import { createRenderer } from './renderer.js';
import { perspective, orthographic, shift, lookAt, multiply, projectPoint, clamp, mix, smooth, damp, spring } from './math.js';

const RADIUS = 3.15;                       // bounding circle of the widest stratum
const CYCLE = 11.5;                        // seconds per request cycle
// One request: interface → services → data → computation, then the response climbs back.
const ACT = [[0, 0.0, 1.05], [1, 1.5, 2.8], [2, 3.3, 4.7], [3, 5.2, 6.9], [0, 8.2, 9.4]];
const HOP = [[0, 1, 0.7, 1.6], [1, 2, 2.5, 3.4], [2, 3, 4.4, 5.3], [3, 0, 6.7, 8.3]];
const TURN = [0, 1, -1, 1];                // quarter-turn direction of each stratum per activation
const INTRO = [0.5, 0.34, 0.18, 0.0];      // arrival delay per stratum: the base lands first
// Callout colours per stratum (premultiplied later): white, lime, yellow, magenta.
const TINT = [[0.957, 0.945, 0.906], [0.773, 0.98, 0.212], [0.961, 0.859, 0.212], [1, 0.2, 0.557]];

// Spring slots: [value, velocity] pairs in one typed array.
const YAW = 0, PITCH = 2, EXPLODE = 4, WIRE = 6, LYAW = 8, LIFT = 16, DIM = 24, LEAD = 32, GLOW = 40, SLOTS = 48;

export function createCore(canvas, { detail = 1, profile = false, shadowSize = 2048, onLost, onRestored } = {}) {
  const scene = buildSculpture({ detail });
  const renderer = createRenderer(canvas, scene, { shadowSize, profile, onLost, onRestored });
  if (!renderer) return null;

  const view = new Float32Array(16), proj = new Float32Array(16), viewProj = new Float32Array(16);
  const tmp = new Float32Array(3);
  const frame = {
    viewProj, cam: new Float32Array(3), light: new Float32Array(3), centre: new Float32Array([0, 4.75, 0]), radius: 6.7,
    layerA: new Float32Array(20), layerB: new Float32Array(20), pxWorld: 0.01, line: 1.2, tone: 0.07, time: 0,
    pulse: new Float32Array([0, 0.3, 0, 0.25]), wire: new Float32Array([0, 0.02, 0, 0]), floor: true, lineCount: 0,
  };
  const sp = new Float32Array(SLOTS);
  const turn = new Float32Array(LAYERS);            // accumulated quarter turns (radians)
  const hub = scene.bounds.map((b) => (b[1] + b[4]) / 2);
  const top = scene.bounds.map((b) => b[4]);
  const anchors = new Float32Array(LAYERS * 2);     // callout anchors, device px
  const bands = new Float32Array(LAYERS * 4);       // screen rect of each stratum, CSS px (x0, y0, x1, y1)
  const labels = new Float32Array(LAYERS * 2).fill(-1);

  const cfg = { yaw: 0.6, pitch: 0.5, fov: 0, drift: 0.2, zoomAssembled: 1.22, roll: 0, unit: 0 };
  const target = { explode: 1, wire: 0, focus: -1, yaw: 0, pitch: 0, leaders: 0 };
  const layout = { w: 1, h: 1, scale: 1, fx: 0, fy: 0, fw: 1, fh: 1 };
  let clock = 0, cyclePrev = 0, introT = -1, introDur = 1.5, reveal = 1, unitPx = 60, moving = true;
  sp[EXPLODE] = 1; sp[LEAD] = sp[LEAD + 2] = sp[LEAD + 4] = sp[LEAD + 6] = 0;

  function projectedHeight(explode, pitch) {
    const yTop = mix(BASE_ASSEMBLED[0], BASE_EXPLODED[0], explode) + top[0];
    return (yTop + 0.3) * Math.cos(pitch) + 2 * RADIUS * Math.sin(pitch);
  }

  function resize(cssW, cssH, scale, fx = 0, fy = 0, fw = cssW, fh = cssH) {
    Object.assign(layout, { w: cssW, h: cssH, scale, fx, fy, fw, fh });
    moving = true;
    return renderer.resize(Math.max(1, Math.round(cssW * scale)), Math.max(1, Math.round(cssH * scale)));
  }

  // Advances the simulation. `live` runs the request cycle; otherwise only springs settle.
  // Returns true while anything is still in motion.
  function tick(dt, live) {
    dt = Math.min(dt, 0.1);
    if (introT >= 0) {
      introT += dt;
      reveal = clamp(introT / introDur, 0, 1);
      if (introT > introDur + 0.2) introT = -1;
    }
    if (live) {
      clock += dt;
      const c = clock % CYCLE;
      for (const [layer, start] of ACT) {
        const crossed = cyclePrev <= c ? start > cyclePrev && start <= c : start > cyclePrev || start <= c;
        if (!crossed) continue;
        if (TURN[layer]) turn[layer] += TURN[layer] * Math.PI / 2;
        else sp[LYAW + 1] += layer === 0 ? 0.7 : 0;
        sp[LIFT + layer * 2 + 1] -= 0.85;
      }
      cyclePrev = c;
    }
    const c = clock % CYCLE;

    damp(sp, EXPLODE, target.explode, 0.16, dt);
    damp(sp, WIRE, target.wire, 0.2, dt);
    const sway = live || clock > 0 ? cfg.drift * Math.sin(clock * 0.13) : 0;
    damp(sp, YAW, target.yaw + sway, 0.14, dt);
    damp(sp, PITCH, target.pitch + (clock > 0 ? 0.025 * Math.sin(clock * 0.19) : 0), 0.14, dt);
    const e = sp[EXPLODE];

    let pulseY = 0, pulse = 0;
    for (const [from, to, start, end] of HOP) {
      if (c < start || c > end || !live) continue;
      const u = (c - start) / (end - start);
      const y0 = mix(BASE_ASSEMBLED[from], BASE_EXPLODED[from], e) + hub[from];
      const y1 = mix(BASE_ASSEMBLED[to], BASE_EXPLODED[to], e) + hub[to];
      pulseY = mix(y0, y1, smooth(u));
      pulse = smooth(u / 0.14) * smooth((1 - u) / 0.14);
    }
    frame.pulse[0] = pulseY; frame.pulse[2] = pulse;

    for (let l = 0; l < LAYERS; l++) {
      spring(sp, LYAW + l * 2, turn[l], 8.5, 0.66, dt);
      spring(sp, LIFT + l * 2, 0, 11, 0.5, dt);
      damp(sp, DIM + l * 2, target.focus >= 0 && target.focus !== l ? 1 : 0, 0.09, dt);
      damp(sp, LEAD + l * 2, target.leaders, 0.1 + l * 0.035, dt);
      damp(sp, GLOW + l * 2, target.focus === l ? 1 : 0, 0.08, dt);
      let env = 0, wave = 0;
      if (live) for (const [layer, start, end] of ACT) {
        if (layer !== l || c < start || c > end) continue;
        const u = (c - start) / (end - start);
        env = smooth(u / 0.12) * smooth((1 - u) / 0.22);
        wave = u * 1.5 - 0.25;
      }
      // A focused stratum keeps a slow wave running so it reads as "selected and alive".
      if (target.focus === l && !env) { env = 0.55; wave = ((clock * 0.35) % 1.5) - 0.25; }
      const float = clock > 0 ? 0.045 * Math.sin(clock * 0.8 + l * 1.7) * e : 0;
      const a = l * 4;
      frame.layerA[a] = mix(BASE_ASSEMBLED[l], BASE_EXPLODED[l], e);
      frame.layerA[a + 1] = sp[LYAW + l * 2];
      frame.layerA[a + 2] = smooth(clamp((reveal - INTRO[l]) / (1 - INTRO[0]), 0, 1));
      frame.layerA[a + 3] = sp[LIFT + l * 2] * 0.3 + float;
      frame.layerB[a] = env; frame.layerB[a + 1] = wave; frame.layerB[a + 2] = sp[DIM + l * 2];
    }
    frame.layerA[18] = 1;                                    // ground is always present
    frame.time = clock;

    const w = sp[WIRE];
    frame.wire[0] = mix(-1.2, frame.layerA[0] + top[0] + 0.6, w);
    frame.wire[2] = w > 0.001 ? 1 : 0;
    frame.wire[3] = Math.sin(Math.PI * clamp(w, 0, 1)) ** 0.5;

    let energy = Math.abs(sp[EXPLODE + 1]) + Math.abs(sp[WIRE + 1]) + Math.abs(sp[YAW + 1]) + Math.abs(sp[PITCH + 1]);
    for (let i = LYAW; i < SLOTS; i += 2) energy += Math.abs(sp[i + 1]);
    const still = energy < 2e-3 && introT < 0 && !moving;
    moving = false;
    return live || !still;
  }

  function camera() {
    const { w, h, scale, fx, fy, fw, fh } = layout;
    const e = sp[EXPLODE], yaw = cfg.yaw + sp[YAW], pitch = clamp(cfg.pitch + sp[PITCH], 0.12, 1.2);
    // Fit: the exploded tower fills the frame rectangle; the assembled one is pushed in.
    const fit = Math.min(fh / projectedHeight(1, cfg.pitch), fw / (2 * RADIUS));
    unitPx = cfg.unit || fit * mix(cfg.zoomAssembled, 1, e);
    const yTop = mix(BASE_ASSEMBLED[0], BASE_EXPLODED[0], e) + top[0];
    const ty = (yTop - 0.3) / 2;
    const halfH = h / 2 / unitPx, halfW = w / 2 / unitPx;
    const dist = cfg.fov > 0.02 ? halfH / Math.tan(cfg.fov / 2) : 40;
    const cp = Math.cos(pitch), spn = Math.sin(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
    frame.cam[0] = sy * cp * dist; frame.cam[1] = ty + spn * dist; frame.cam[2] = cy * cp * dist;
    lookAt(view, frame.cam[0], frame.cam[1], frame.cam[2], 0, ty, 0);
    if (cfg.fov > 0.02) perspective(proj, cfg.fov, w / h, Math.max(0.5, dist - 16), dist + 16);
    else orthographic(proj, halfW, halfH, dist - 16, dist + 16);
    shift(proj, ((fx + fw / 2) / w) * 2 - 1, 1 - ((fy + fh / 2) / h) * 2);
    if (cfg.roll) {                                     // exploration only: roll the picture plane
      const c = Math.cos(cfg.roll), s = Math.sin(cfg.roll);
      for (let k = 0; k < 4; k++) { const x = view[k * 4], y = view[k * 4 + 1]; view[k * 4] = c * x - s * y; view[k * 4 + 1] = s * x + c * y; }
    }
    multiply(viewProj, proj, view);
    // Studio light fixed to the camera: upper left, slightly towards the viewer.
    let lx = -0.62 * cy + 0.2 * sy, ly = 0.74, lz = 0.62 * sy + 0.2 * cy;
    const ll = 1 / Math.hypot(lx, ly, lz);
    frame.light[0] = lx * ll; frame.light[1] = ly * ll; frame.light[2] = lz * ll;
    frame.pxWorld = 1 / (unitPx * scale);
    frame.line = Math.max(1, 1.15 * scale);
    frame.tone = 4.6 / unitPx;                          // screen pitch ≈ 4.6 CSS px at any size or density
    frame.centre[1] = 4.75;

    // Screen-space bands and callout anchors for each stratum.
    for (let l = 0; l < LAYERS; l++) {
      const base = frame.layerA[l * 4] + frame.layerA[l * 4 + 3], b = scene.bounds[l];
      projectPoint(tmp, 0, viewProj, 0, base + b[4], 0);
      const yTopPx = (1 - tmp[1]) / 2 * h, xPx = (tmp[0] + 1) / 2 * w;
      projectPoint(tmp, 0, viewProj, 0, base + b[1], 0);
      const yBotPx = (1 - tmp[1]) / 2 * h, r = RADIUS * 0.72 * unitPx;
      const lift = r * Math.sin(pitch) * 0.7;
      bands[l * 4] = xPx - r; bands[l * 4 + 1] = yTopPx - lift; bands[l * 4 + 2] = xPx + r; bands[l * 4 + 3] = yBotPx + lift;
      projectPoint(tmp, 0, viewProj, 0, base + hub[l], 0);
      anchors[l * 2] = ((tmp[0] + 1) / 2 * w + (l === 0 ? 1.84 : 2.3) * unitPx) * scale;
      anchors[l * 2 + 1] = (1 - tmp[1]) / 2 * h * scale;
    }
  }

  // Callouts: a 45° elbow from each label to its stratum, drawn in with the LEAD springs.
  function leaders() {
    const { scale } = layout, width = Math.max(1, Math.round(scale));
    let n = 0;
    for (let l = 0; l < LAYERS; l++) {
      const lx = labels[l * 2], ly = labels[l * 2 + 1], t = sp[LEAD + l * 2];
      if (lx < 0 || t < 0.01) continue;
      const ax = anchors[l * 2], ay = anchors[l * 2 + 1];
      const y = Math.round(ly) + 0.5, dy = ay - y, dir = lx > ax ? -1 : 1;
      const kx = ax - dir * Math.abs(dy);                 // elbow
      const g = sp[GLOW + l * 2], dimmed = sp[DIM + l * 2];
      const c = TINT[l], a = (0.5 + 0.5 * g) * (1 - 0.6 * dimmed);
      const cr = mix(0.62, c[0], 0.35 + 0.65 * g), cg = mix(0.63, c[1], 0.35 + 0.65 * g), cb = mix(0.55, c[2], 0.35 + 0.65 * g);
      const run = Math.abs(kx - lx), diag = Math.abs(dy) * Math.SQRT2, total = run + diag, drawn = total * t;
      const r1 = Math.min(drawn, run);
      n = renderer.segment(n, lx, y, lx + dir * r1, y, width, cr, cg, cb, a);
      if (drawn > run) {
        const u = (drawn - run) / (diag || 1);
        n = renderer.segment(n, kx, y, mix(kx, ax, u), mix(y, ay, u), width, cr, cg, cb, a);
      }
      if (t > 0.92) {
        const s = (2.5 + g) * scale;
        n = renderer.segment(n, ax - s, ay, ax + s, ay, s * 2, c[0], c[1], c[2], 1 - 0.5 * dimmed);
      }
    }
    frame.lineCount = n;
  }

  function render() { camera(); leaders(); return renderer.render(frame); }

  function layerAt(xCss, yCss) {
    let best = -1, bestD = 1e9;
    for (let l = 0; l < LAYERS; l++) {
      const x0 = bands[l * 4], y0 = bands[l * 4 + 1], x1 = bands[l * 4 + 2], y1 = bands[l * 4 + 3];
      if (xCss < x0 || xCss > x1 || yCss < y0 || yCss > y1) continue;
      const d = Math.abs(yCss - (y0 + y1) / 2);
      if (d < bestD) { bestD = d; best = l; }
    }
    return best;
  }

  return {
    scene, renderer, cfg, target, frame, layout, labels, anchors, bands,
    resize, tick, render, layerAt,
    get unitPx() { return unitPx; },
    get explode() { return sp[EXPLODE]; },
    get clock() { return clock; },
    set clock(v) { clock = v; cyclePrev = v % CYCLE; },
    startIntro(duration = 1.5) { introT = 0; introDur = duration; reveal = 0; },
    skipIntro() { introT = -1; reveal = 1; },
    // Jumps every spring to its target: used for static frames and reduced motion.
    settle() {
      sp[EXPLODE] = target.explode; sp[WIRE] = target.wire; sp[YAW] = target.yaw; sp[PITCH] = target.pitch;
      for (let l = 0; l < LAYERS; l++) {
        sp[LYAW + l * 2] = turn[l]; sp[LIFT + l * 2] = 0; sp[LEAD + l * 2] = target.leaders;
        sp[DIM + l * 2] = target.focus >= 0 && target.focus !== l ? 1 : 0; sp[GLOW + l * 2] = target.focus === l ? 1 : 0;
      }
      for (let i = 1; i < SLOTS; i += 2) sp[i] = 0;
    },
    nudge() { moving = true; },
    // Canvas-space CSS y of a stratum's hub in the exploded pose at rest (for the captions).
    restY(l) {
      const fit = Math.min(layout.fh / projectedHeight(1, cfg.pitch), layout.fw / (2 * RADIUS));
      const ty = (BASE_EXPLODED[0] + top[0] - 0.3) / 2;
      return layout.fy + layout.fh / 2 - (BASE_EXPLODED[l] + hub[l] - ty) * Math.cos(cfg.pitch) * fit;
    },
  };
}
