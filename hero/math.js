// Minimal column-major 4×4 algebra for the hero renderer.
// Every function writes into a caller-owned Float32Array: no per-frame allocation.

export function perspective(out, fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2), nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / aspect; out[5] = f;
  out[10] = (far + near) * nf; out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

export function orthographic(out, halfW, halfH, near, far) {
  out.fill(0);
  out[0] = 1 / halfW; out[5] = 1 / halfH;
  out[10] = -2 / (far - near);
  out[14] = -(far + near) / (far - near);
  out[15] = 1;
  return out;
}

// Lens shift in NDC units: moves the projected image without changing its shape.
export function shift(m, x, y) {
  for (let c = 0; c < 4; c++) {
    m[c * 4] += x * m[c * 4 + 3];
    m[c * 4 + 1] += y * m[c * 4 + 3];
  }
  return m;
}

export function lookAt(out, ex, ey, ez, tx, ty, tz) {
  // Up is fixed to +Y; the orbit never reaches the poles.
  let fx = ex - tx, fy = ey - ty, fz = ez - tz;
  let l = 1 / Math.hypot(fx, fy, fz); fx *= l; fy *= l; fz *= l;
  let rx = fz, rz = -fx;              // cross(up, f) with up = (0, 1, 0)
  l = 1 / Math.hypot(rx, rz); rx *= l; rz *= l;
  const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx;
  out[0] = rx; out[1] = ux; out[2] = fx; out[3] = 0;
  out[4] = 0;  out[5] = uy; out[6] = fy; out[7] = 0;
  out[8] = rz; out[9] = uz; out[10] = fz; out[11] = 0;
  out[12] = -(rx * ex + rz * ez);
  out[13] = -(ux * ex + uy * ey + uz * ez);
  out[14] = -(fx * ex + fy * ey + fz * ez);
  out[15] = 1;
  return out;
}

export function multiply(out, a, b) {
  for (let c = 0; c < 4; c++) {
    const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
    out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

// World point → normalized device coordinates, written to out[offset..offset+2].
export function projectPoint(out, offset, m, x, y, z) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  out[offset]     = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
  out[offset + 1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
  out[offset + 2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
  return out;
}

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// Critically damped spring: moves `state[i]` toward target without overshoot.
// state layout: [value, velocity]. Frame-rate independent for any dt.
export function damp(state, i, target, halfLife, dt) {
  const omega = 1.6783469 / Math.max(halfLife, 1e-4);   // ≈ ln(2)-scaled natural frequency
  const x = state[i] - target, v = state[i + 1];
  const e = Math.exp(-omega * dt);
  const t = (v + omega * x) * dt;
  state[i] = target + (x + t) * e;
  state[i + 1] = (v - omega * t) * e;
}

// Under-damped spring (semi-implicit Euler in ≤ 8 ms substeps): used where a little overshoot
// reads as mechanical weight, e.g. the quarter turns of a stratum.
export function spring(state, i, target, omega, zeta, dt) {
  let n = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / n;
  for (; n > 0; n--) {
    state[i + 1] += (-omega * omega * (state[i] - target) - 2 * zeta * omega * state[i + 1]) * h;
    state[i] += state[i + 1] * h;
  }
}
