// Computational Core — a procedural sculpture in four strata.
// Interface (0) → Services (1) → Data (2) → Computation (3), stacked on one axis.
// Everything is an instance of a unit box or a unit cylinder; nothing is imported.
// The structure is a metaphor: it does not depict real hardware or a real architecture.

export const FLOATS = 16;               // per-instance layout, see renderer.js
export const P = { BG: 0, PANEL: 1, BONE: 2, LIME: 3, MAGENTA: 4, YELLOW: 5, GRAY: 6, OLIVE: 7 };
export const S = { SOLID: 0, INK: 1, EMIT: 2, LINK: 3, FLOOR: 4 };
export const LAYERS = 4;

// Layer origins on the Y axis for the two poses. Index 4 is the static ground.
export const BASE_ASSEMBLED = [3.72, 2.5, 1.18, 0, 0];
export const BASE_EXPLODED = [7.25, 4.95, 2.55, 0, 0];

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSculpture({ detail = 1 } = {}) {
  const boxes = [], cyls = [];
  const rand = mulberry32(0xCAA7);
  const bounds = Array.from({ length: LAYERS }, () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);

  // x, z: centre. y: bottom. w, h, d: full extents. Layer-local coordinates.
  function add(list, layer, x, y, z, w, h, d, o = {}) {
    const { yaw = 0, fill = P.BONE, line = P.BG, style = S.SOLID, seed = rand(),
      pop = 0, phase = 0, axis = 1, flow = 0, flowPhase = 0, top = 0 } = o;
    list.push(x, y + h / 2, z, yaw, w, h, d, layer,
      fill, line, style, seed, pop, phase, axis + 4 * flow, style === S.LINK ? top : flowPhase);
    if (layer < LAYERS && style !== S.LINK) {
      const b = bounds[layer], r = Math.hypot(w, d) / 2;
      const ex = yaw ? r : w / 2, ez = yaw ? r : d / 2;
      b[0] = Math.min(b[0], x - ex); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z - ez);
      b[3] = Math.max(b[3], x + ex); b[4] = Math.max(b[4], y + h); b[5] = Math.max(b[5], z + ez);
    }
  }
  const box = (...a) => add(boxes, ...a);
  const cyl = (...a) => add(cyls, ...a);
  // A hollow rectangle made of four beams lying on XZ (t: beam width, h: height).
  function ringXZ(layer, x, y, z, w, d, t, h, o) {
    box(layer, x, y, z - d / 2 + t / 2, w, h, t, o);
    box(layer, x, y, z + d / 2 - t / 2, w, h, t, o);
    box(layer, x - w / 2 + t / 2, y, z, t, h, d - 2 * t, o);
    box(layer, x + w / 2 - t / 2, y, z, t, h, d - 2 * t, o);
  }
  // A hollow rectangle standing on XY (a window frame), depth along Z.
  function frameXY(layer, x, y, z, w, h, t, depth, o) {
    box(layer, x, y, z, w, t, depth, o);
    box(layer, x, y + h - t, z, w, t, depth, o);
    box(layer, x - w / 2 + t / 2, y + t, z, t, h - 2 * t, depth, o);
    box(layer, x + w / 2 - t / 2, y + t, z, t, h - 2 * t, depth, o);
  }

  // ───────────────────────── 3 · COMPUTATION ─────────────────────────
  // The densest stratum: substrate, pin fringe, ribbed magenta mass, a die of cells.
  {
    const L = 3, ink = { fill: P.PANEL, line: P.MAGENTA, style: S.INK };
    box(L, 0, 0, 0, 4.4, 0.2, 4.4, ink);
    // Pin fringe: only the two outer rows can ever be seen from above.
    const n = detail < 1 ? 9 : 13, pitch = 4.1 / (n - 1);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (Math.min(i, j, n - 1 - i, n - 1 - j) > 1) continue;
      box(L, (i - (n - 1) / 2) * pitch, -0.3, (j - (n - 1) / 2) * pitch, 0.075, 0.3, 0.075,
        { fill: P.BONE, line: P.BONE });
    }
    // Two ribbed banks flank the die; heights step down towards the outside.
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
      const h = 0.62 - i * 0.055;
      box(L, side * (1.12 + i * 0.145), 0.2, 0, 0.075, h, 3.5,
        { fill: P.MAGENTA, pop: 0.05, phase: 0.55 + i * 0.05 });
    }
    // Rear ridge: a bar carrying a row of drums.
    box(L, 0, 0.2, -1.78, 1.75, 0.3, 0.42, ink);
    for (let i = 0; i < 4; i++) {
      cyl(L, -0.6 + i * 0.4, 0.5, -1.78, 0.3, 0.5, 0.3, { fill: P.BONE });
      cyl(L, -0.6 + i * 0.4, 1.0, -1.78, 0.3, 0.05, 0.3, { fill: P.MAGENTA });
    }
    // Die: a bone carrier with a 4×4 field of cells that fire in sequence.
    box(L, 0, 0.2, 0, 1.74, 0.13, 1.74, { fill: P.BONE });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const order = (i * 5 + j * 3) % 16;
      box(L, (i - 1.5) * 0.39, 0.33, (j - 1.5) * 0.39, 0.3, 0.1 + ((i + j) % 3) * 0.045, 0.3,
        { fill: P.PANEL, line: P.MAGENTA, style: S.INK, pop: 0.16, phase: order / 16 });
    }
    // Front traces fan out from the die to the substrate edge.
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.24, len = 0.78 - Math.abs(i - 3) * 0.07;
      box(L, x, 0.2, 0.9 + len / 2, 0.028, 0.014, len,
        { fill: P.MAGENTA, line: P.MAGENTA, style: S.EMIT, flow: 3, flowPhase: i * 0.13 });
      box(L, x, 0.2, 0.9 + len + 0.05, 0.1, 0.03, 0.1, { fill: P.BONE, line: P.BONE });
    }
    // Spine socket.
    cyl(L, 0, 0.43, 0, 0.34, 0.1, 0.34, { fill: P.LIME });
  }

  // ───────────────────────────── 2 · DATA ─────────────────────────────
  // Ordered strata: racks of thin leaves, a platter stack, a stepped ledger, an index rail.
  {
    const L = 2, ink = { fill: P.PANEL, line: P.YELLOW, style: S.INK };
    ringXZ(L, 0, 0, 0, 4.0, 4.0, 0.17, 0.14, ink);
    box(L, -0.25, 0, -0.12, 0.12, 0.1, 3.66, ink);
    box(L, 0.45, 0, 0.18, 3.1, 0.1, 0.12, ink);
    // Rack A — sixteen tall leaves; one in four is an index leaf.
    for (let i = 0; i < 16; i++) {
      const h = 0.92 + 0.1 * Math.sin(i * 1.9) + (i % 4 === 1 ? 0.12 : 0);
      box(L, -1.74 + i * 0.086, 0.14, -1.02, 0.046, h, 1.46,
        { fill: i % 4 === 1 ? P.YELLOW : P.BONE, pop: 0.2, phase: i / 16 });
    }
    // Rack B — twelve lower leaves, turned ninety degrees.
    for (let i = 0; i < 12; i++) {
      const dark = i % 5 === 3;
      box(L, 1.12, 0.14, 0.42 + i * 0.118, 1.32, 0.56 + 0.07 * Math.cos(i * 2.3), 0.046,
        dark ? { ...ink, pop: 0.14, phase: 0.3 + i / 18 } : { fill: P.BONE, pop: 0.14, phase: 0.3 + i / 18 });
    }
    // Platter stack on a yellow spindle.
    for (let i = 0; i < 7; i++)
      cyl(L, -1.08, 0.2 + i * 0.125, 1.02, i % 2 ? 1.12 : 1.26, 0.05, i % 2 ? 1.12 : 1.26,
        { fill: P.BONE, pop: 0.03, phase: 0.6 + i * 0.05 });
    cyl(L, -1.08, 0.14, 1.02, 0.17, 1.1, 0.17, { fill: P.YELLOW });
    // Stepped ledger.
    box(L, 1.16, 0.14, -1.08, 1.34, 0.24, 1.24, ink);
    box(L, 1.08, 0.38, -1.16, 1.02, 0.24, 0.92, ink);
    box(L, 0.98, 0.62, -1.26, 0.56, 0.34, 0.5, { fill: P.BONE });
    box(L, 0.98, 0.96, -1.26, 0.2, 0.05, 0.2, { fill: P.YELLOW });
    // Index rail with ticks along the front beam.
    box(L, 0, 0.14, 1.915, 3.5, 0.05, 0.05, { fill: P.YELLOW, line: P.YELLOW, style: S.EMIT, flow: 1 });
    for (let i = 0; i < 15; i++)
      box(L, -1.68 + i * 0.24, 0.19, 1.915, 0.024, i % 5 === 0 ? 0.2 : 0.11, 0.024, { fill: P.BONE, line: P.BONE });
  }

  // ─────────────────────────── 1 · SERVICES ───────────────────────────
  // Independent modules held by a shared bus ring: no tray, mostly air.
  {
    const L = 1, ink = { fill: P.PANEL, line: P.LIME, style: S.INK };
    const bus = { fill: P.LIME, line: P.LIME, style: S.EMIT };
    const y = 0.42;
    // Bus ring and spokes to the spine hub.
    box(L, 0, y, -1.18, 2.43, 0.07, 0.07, { ...bus, flow: 1, flowPhase: 0.0 });
    box(L, 0, y, 1.18, 2.43, 0.07, 0.07, { ...bus, flow: 1, flowPhase: 0.5 });
    box(L, -1.18, y, 0, 0.07, 0.07, 2.43, { ...bus, flow: 3, flowPhase: 0.25 });
    box(L, 1.18, y, 0, 0.07, 0.07, 2.43, { ...bus, flow: 3, flowPhase: 0.75 });
    box(L, 0, y + 0.012, 0, 2.3, 0.045, 0.045, { ...bus, flow: 1, flowPhase: 0.1 });
    box(L, 0, y + 0.012, 0, 0.045, 0.045, 2.3, { ...bus, flow: 3, flowPhase: 0.6 });
    cyl(L, 0, y - 0.1, 0, 0.42, 0.28, 0.42, ink);
    cyl(L, 0, y + 0.18, 0, 0.26, 0.05, 0.26, { fill: P.LIME });
    // M1 — broad block with a bone deck and two ports.
    box(L, -1.5, 0.05, 1.5, 1.12, 0.6, 1.12, { ...ink, pop: 0.07, phase: 0.0 });
    box(L, -1.5, 0.65, 1.5, 0.8, 0.06, 0.8, { fill: P.BONE, pop: 0.07, phase: 0.0 });
    box(L, -1.5, 0.71, 1.5, 0.22, 0.05, 0.22, { fill: P.LIME, pop: 0.07, phase: 0.0 });
    for (const dx of [-0.26, 0.26]) box(L, -1.5 + dx, 0.2, 2.09, 0.16, 0.16, 0.08, { fill: P.BONE });
    // M2 — an open cage with a solid lime heart.
    {
      const cx = 1.52, cz = 1.42, s = 0.96, t = 0.05, y0 = 0.02, edge = { fill: P.BONE, line: P.BONE };
      for (const ax of [-1, 1]) for (const az of [-1, 1])
        box(L, cx + ax * (s - t) / 2, y0, cz + az * (s - t) / 2, t, s, t, edge);
      for (const yy of [y0, y0 + s - t]) ringXZ(L, cx, yy, cz, s, s, t, t, edge);
      box(L, cx, y0 + 0.27, cz, 0.44, 0.44, 0.44, { fill: P.LIME, pop: 0.1, phase: 0.18 });
    }
    // M3 — drum with a lime collar.
    cyl(L, 1.5, 0.04, -1.48, 1.02, 0.7, 1.02, { ...ink, pop: 0.07, phase: 0.36 });
    cyl(L, 1.5, 0.74, -1.48, 1.08, 0.06, 1.08, { fill: P.LIME, pop: 0.07, phase: 0.36 });
    cyl(L, 1.5, 0.8, -1.48, 0.44, 0.12, 0.44, { fill: P.BONE, pop: 0.07, phase: 0.36 });
    // M4 — tall mast with three fins.
    box(L, -1.48, 0, -1.46, 0.68, 1.02, 0.68, { ...ink, pop: 0.07, phase: 0.54 });
    for (let i = 0; i < 3; i++)
      box(L, -1.48, 1.08 + i * 0.12, -1.46, 0.9 - i * 0.2, 0.04, 0.9 - i * 0.2, { fill: P.BONE, pop: 0.07, phase: 0.54 });
    // M5 — low console with status pips.
    box(L, 0.02, 0.16, 1.86, 1.3, 0.28, 0.5, { fill: P.BONE, pop: 0.06, phase: 0.09 });
    for (let i = 0; i < 5; i++)
      box(L, -0.46 + i * 0.24, 0.44, 1.86, 0.1, 0.04, 0.1, { fill: P.LIME, line: P.LIME, style: S.EMIT, pop: 0.05, phase: 0.1 + i * 0.03 });
    // M6 — side block.   M7 — offset pair.
    box(L, 1.88, 0.14, -0.02, 0.56, 0.5, 1.02, { ...ink, pop: 0.07, phase: 0.27 });
    box(L, 1.88, 0.64, -0.2, 0.3, 0.08, 0.3, { fill: P.BONE, pop: 0.07, phase: 0.27 });
    box(L, -1.86, 0.1, -0.12, 0.6, 0.6, 0.6, { ...ink, pop: 0.07, phase: 0.45 });
    box(L, -1.78, 0.7, -0.04, 0.34, 0.34, 0.34, { fill: P.LIME, pop: 0.12, phase: 0.45 });
    // Stubs from the ring to each module.
    for (const [x, z, w, d] of [[-1.18, 1.18, 0.5, 0.045], [1.18, 1.18, 0.5, 0.045], [1.18, -1.18, 0.5, 0.045],
      [-1.18, -1.18, 0.5, 0.045], [0, 1.4, 0.045, 0.44], [1.42, 0, 0.44, 0.045], [-1.4, 0, 0.44, 0.045]])
      box(L, x, y + 0.012, z, w, 0.045, d, { ...bus, yaw: w === 0.5 ? (x * z > 0 ? -Math.PI / 4 : Math.PI / 4) : 0 });
  }

  // ─────────────────────────── 0 · INTERFACE ───────────────────────────
  // The lightest stratum: a standing window, composited planes at different depths.
  {
    const L = 0, bone = { fill: P.BONE }, pane = { fill: P.PANEL, line: P.BONE, style: S.INK };
    const thin = { fill: P.GRAY, line: P.GRAY, style: S.EMIT };
    const y0 = 0.28, W = 3.6, H = 2.2;
    // Skids and mast foot.
    for (const z of [-0.4, 0.4]) box(L, 0, 0, z, 3.0, 0.07, 0.1, bone);
    for (const x of [-1.2, 1.2]) box(L, x, 0.07, 0, 0.1, 0.21, 0.9, bone);
    frameXY(L, 0, y0, 0, W, H, 0.075, 0.1, bone);
    // Layout grid, one step behind the window.
    for (let i = 0; i <= 8; i++) box(L, -1.7 + i * 0.425, y0 + 0.07, -0.26, 0.016, H - 0.14, 0.016, thin);
    for (let i = 0; i <= 4; i++) box(L, 0, y0 + 0.08 + i * 0.51, -0.26, W - 0.16, 0.016, 0.016, thin);
    // An older, smaller window further back.
    frameXY(L, 0.74, y0 + 0.92, -0.62, 2.3, 1.5, 0.04, 0.04, { fill: P.GRAY, line: P.GRAY, style: S.EMIT });
    // Header bar and navigation ticks.
    box(L, 0, y0 + H - 0.37, 0.02, W - 0.3, 0.2, 0.05, bone);
    for (let i = 0; i < 3; i++) box(L, 0.7 + i * 0.34, y0 + H - 0.31, 0.07, 0.22, 0.08, 0.02, { fill: P.PANEL, line: P.PANEL });
    // Sidebar with menu lines.
    box(L, -1.3, y0 + 0.16, 0.02, 0.72, 1.56, 0.04, pane);
    for (let i = 0; i < 5; i++)
      box(L, -1.34 + (i % 2) * 0.05, y0 + 1.5 - i * 0.22, 0.06, 0.46 - (i % 2) * 0.1, 0.05, 0.02, { fill: i === 1 ? P.LIME : P.BONE, line: i === 1 ? P.LIME : P.BONE, style: S.EMIT });
    // Cards: three flat panes and one lime card lifted towards the viewer.
    const cw = 1.14, ch = 0.7;
    box(L, -0.2, y0 + 1.02, 0.02, cw, ch, 0.04, pane);
    box(L, -0.2, y0 + 0.16, 0.02, cw, ch, 0.04, pane);
    box(L, 1.1, y0 + 0.16, 0.02, cw, ch, 0.04, pane);
    box(L, 1.1, y0 + 1.02, 0.5, cw, ch, 0.05, { fill: P.LIME, pop: 0.16, phase: 0.2, axis: 2 });
    for (const dx of [-1, 1]) for (const dy of [0, 1])
      box(L, 1.1 + dx * (cw / 2 - 0.06), y0 + 1.08 + dy * (ch - 0.14), 0.27, 0.02, 0.02, 0.46, thin);
    // Chart bars in the lower-left card.
    for (let i = 0; i < 6; i++)
      box(L, -0.62 + i * 0.17, y0 + 0.24, 0.06, 0.1, 0.14 + 0.36 * Math.abs(Math.sin(i * 1.3 + 0.6)), 0.03,
        { fill: P.BONE, pop: 0.12, phase: 0.45 + i * 0.07 });
    // Text lines in the lower-right card.
    for (let i = 0; i < 3; i++)
      box(L, 1.1 - i * 0.09, y0 + 0.66 - i * 0.16, 0.06, 0.86 - i * 0.18, 0.05, 0.02, { fill: P.BONE, line: P.BONE, style: S.EMIT });
    // A floating sheet overlapping sidebar and card, and the pointer in front of everything.
    box(L, -0.86, y0 + 0.5, 0.3, 0.92, 0.52, 0.04, { ...bone, pop: 0.12, phase: 0.62, axis: 2 });
    box(L, -0.86, y0 + 0.86, 0.33, 0.66, 0.05, 0.02, { fill: P.PANEL, line: P.PANEL, pop: 0.12, phase: 0.62, axis: 2 });
    box(L, -0.98, y0 + 0.72, 0.33, 0.42, 0.05, 0.02, { fill: P.PANEL, line: P.PANEL, pop: 0.12, phase: 0.62, axis: 2 });
    box(L, 1.56, y0 + 0.94, 0.82, 0.17, 0.17, 0.035, { fill: P.BONE, pop: 0.2, phase: 0.05, axis: 2 });
  }

  // ───────────────────────────── SPINE ─────────────────────────────
  // One lime conductor through every stratum. LINK instances stretch between two layers:
  // their base sits in `layer`, their top at local height `top` of the layer above.
  {
    const rod = { fill: P.LIME, line: P.LIME, style: S.EMIT, flow: 2 };
    const link = { fill: P.LIME, line: P.LIME, style: S.LINK };
    box(3, 0, 0.5, 0, 0.085, 0.42, 0.085, rod);
    box(2, 0, 0, 0, 0.085, 1.22, 0.085, rod);
    box(1, 0, 0.1, 0, 0.085, 0.86, 0.085, rod);
    box(0, 0, 0, 0, 0.085, 0.3, 0.085, rod);
    box(3, 0, 0.92, 0, 0.085, 1, 0.085, { ...link, top: 0 });
    box(2, 0, 1.22, 0, 0.085, 1, 0.085, { ...link, top: 0.1 });
    box(1, 0, 0.96, 0, 0.085, 1, 0.085, { ...link, top: 0 });
    // Two thinner companions, close enough to the axis to survive layer rotation.
    for (const dx of [-0.13, 0.13]) {
      box(3, dx, 0.92, 0, 0.022, 1, 0.022, { ...link, top: 0, fill: P.OLIVE, line: P.OLIVE });
      box(2, dx, 0.5, 0, 0.022, 1, 0.022, { ...link, top: 0.2, fill: P.OLIVE, line: P.OLIVE });
      box(1, dx, 0.6, 0, 0.022, 1, 0.022, { ...link, top: 0.05, fill: P.OLIVE, line: P.OLIVE });
    }
  }

  // Anchor of each stratum for callouts: right-hand edge, mid height (layer-local).
  const anchors = bounds.map((b) => [b[3], (b[1] + b[4]) / 2, 0]);
  return {
    boxes: new Float32Array(boxes), cylinders: new Float32Array(cyls),
    boxCount: boxes.length / FLOATS, cylinderCount: cyls.length / FLOATS,
    bounds, anchors,
  };
}
