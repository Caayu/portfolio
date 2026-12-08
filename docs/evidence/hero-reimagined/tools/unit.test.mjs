// Etapa 11.1 — testes unitários dos módulos puros do hero (sem navegador).
// Uso (a partir de github-pages/): node --test docs/evidence/hero-reimagined/tools/unit.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { perspective, orthographic, shift, lookAt, multiply, projectPoint, clamp, mix, smooth, damp, spring } from '../../../../hero/math.js';
import { buildSculpture, FLOATS, LAYERS, S, P, BASE_ASSEMBLED, BASE_EXPLODED } from '../../../../hero/sculpture.js';

const near = (a, b, e = 1e-5) => Math.abs(a - b) <= e;
const m4 = () => new Float32Array(16);

test('orthographic maps the view box to the unit cube', () => {
  const p = orthographic(m4(), 4, 3, 1, 9), o = new Float32Array(3);
  projectPoint(o, 0, p, 4, -3, -1); assert(near(o[0], 1) && near(o[1], -1) && near(o[2], -1));
  projectPoint(o, 0, p, -4, 3, -9); assert(near(o[0], -1) && near(o[1], 1) && near(o[2], 1));
});

test('perspective keeps the optical axis centred and orders depth', () => {
  const p = perspective(m4(), Math.PI / 3, 1.5, 0.5, 50), a = new Float32Array(3), b = new Float32Array(3);
  projectPoint(a, 0, p, 0, 0, -2); projectPoint(b, 0, p, 0, 0, -20);
  assert(near(a[0], 0) && near(a[1], 0) && a[2] < b[2] && a[2] > -1 && b[2] < 1);
  projectPoint(a, 0, p, 0, Math.tan(Math.PI / 6) * 5, -5); assert(near(a[1], 1, 1e-4));
});

test('lookAt builds an orthonormal basis that looks at the target', () => {
  const v = lookAt(m4(), 3, 4, 5, 0, 1, 0), o = new Float32Array(3);
  const id = orthographic(m4(), 1, 1, -1, 1);                       // x, y unchanged; z flipped
  projectPoint(o, 0, multiply(m4(), id, v), 0, 1, 0);
  assert(near(o[0], 0) && near(o[1], 0), 'target on the optical axis');
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) assert(near(v[i] * v[j] + v[4 + i] * v[4 + j] + v[8 + i] * v[8 + j], 0), 'rows orthogonal');
  for (const i of [0, 1, 2]) assert(near(Math.hypot(v[i], v[4 + i], v[8 + i]), 1), 'rows unit length');
  assert(v[5] > 0, '+Y stays up');
});

test('multiply is the matrix product (column-major)', () => {
  const a = lookAt(m4(), 1, 2, 3, 0, 0, 0), b = orthographic(m4(), 2, 2, 0.1, 20), ab = multiply(m4(), b, a), o1 = new Float32Array(3), o2 = new Float32Array(3), t = new Float32Array(3);
  const id = m4(); id[0] = id[5] = id[10] = id[15] = 1;
  assert(multiply(m4(), id, a).every((v, i) => near(v, a[i], 1e-7)), 'identity is neutral');
  projectPoint(o1, 0, ab, 0.3, -0.7, 0.2);
  projectPoint(t, 0, a, 0.3, -0.7, 0.2); projectPoint(o2, 0, b, t[0], t[1], t[2]);
  assert(near(o1[0], o2[0]) && near(o1[1], o2[1]) && near(o1[2], o2[2]));
});

test('lens shift translates the image in NDC without changing its shape', () => {
  const p = orthographic(m4(), 2, 2, 1, 9), q = shift(Float32Array.from(p), 0.25, -0.5), a = new Float32Array(3), b = new Float32Array(3);
  for (const [x, y] of [[0, 0], [1, 1], [-2, 0.5]]) { projectPoint(a, 0, p, x, y, -3); projectPoint(b, 0, q, x, y, -3); assert(near(b[0] - a[0], 0.25) && near(b[1] - a[1], -0.5) && near(a[2], b[2])); }
});

test('scalar helpers', () => {
  assert.equal(clamp(5, 0, 1), 1); assert.equal(clamp(-5, 0, 1), 0); assert.equal(mix(2, 4, 0.25), 2.5);
  assert.equal(smooth(-1), 0); assert.equal(smooth(2), 1); assert.equal(smooth(0.5), 0.5);
});

test('damp: half-life, no overshoot, independent of the frame rate', () => {
  const run = (dt, time) => { const s = new Float32Array([0, 0]); let min = 0, max = 0; for (let t = 0; t < time - 1e-9; t += dt) { damp(s, 0, 1, 0.2, dt); min = Math.min(min, s[0]); max = Math.max(max, s[0]); } return [s[0], min, max]; };
  const [a] = run(1 / 240, 0.2), [b] = run(1 / 60, 0.2), [c] = run(1 / 20, 0.2);
  assert(near(a, 0.5, 0.02), `half-way after one half-life (${a})`);
  assert(near(a, b, 2e-3) && near(a, c, 2e-3), `same position at 240, 60 and 20 Hz (${a}, ${b}, ${c})`);
  const [end, min, max] = run(1 / 60, 3);
  assert(near(end, 1, 1e-4) && min >= 0 && max <= 1 + 1e-6, 'converges without overshoot');
});

test('spring: stable for long frames, overshoots a little, settles', () => {
  for (const dt of [1 / 144, 1 / 60, 1 / 30, 0.1]) {
    const s = new Float32Array([0, 0]); let peak = 0;
    for (let t = 0; t < 4; t += dt) { spring(s, 0, 1, 8.5, 0.66, dt); assert(Number.isFinite(s[0])); peak = Math.max(peak, s[0]); }
    assert(peak > 1.01 && peak < 1.2, `overshoot within 1–20% at dt=${dt.toFixed(4)} (${peak})`);
    assert(near(s[0], 1, 2e-3) && near(s[1], 0, 2e-2), `settled at dt=${dt.toFixed(4)}`);
  }
});

for (const detail of [1, 0.6]) test(`sculpture (detail ${detail}): well-formed instance buffers`, () => {
  const s = buildSculpture({ detail });
  assert.equal(s.boxes.length, s.boxCount * FLOATS); assert.equal(s.cylinders.length, s.cylinderCount * FLOATS);
  assert(s.boxCount > 200 && s.boxCount + s.cylinderCount < 400, `${s.boxCount} boxes + ${s.cylinderCount} cylinders`);
  const seen = new Set();
  for (const [list, count] of [[s.boxes, s.boxCount], [s.cylinders, s.cylinderCount]]) for (let i = 0; i < count; i++) {
    const v = list.subarray(i * FLOATS, (i + 1) * FLOATS);
    assert(v.every(Number.isFinite), 'finite');
    assert(v[4] > 0 && v[5] > 0 && v[6] > 0, 'positive size');
    assert(Number.isInteger(v[7]) && v[7] >= 0 && v[7] < LAYERS, 'valid stratum');
    assert(Number.isInteger(v[8]) && v[8] >= 0 && v[8] <= 7 && Number.isInteger(v[9]) && v[9] >= 0 && v[9] <= 7, 'palette index');
    assert(Object.values(S).includes(v[10]) && v[10] !== S.FLOOR, 'known style');
    assert(v[11] >= 0 && v[11] <= 1, 'seed in [0, 1]');
    assert(Math.hypot(v[0], v[2]) < 3.3, 'inside the bounding cylinder used by the camera');
    if (v[10] === S.LINK) { assert(Math.hypot(v[0], v[2]) < 0.5, 'links stay close to the axis (the vertex shader does not turn them with a stratum)'); assert(v[7] >= 1, 'a link hangs from the stratum above'); }
    seen.add(v[7]);
  }
  assert.equal(seen.size, LAYERS, 'every stratum has geometry');
  assert.equal(s.bounds.length, LAYERS);
  for (const b of s.bounds) assert(b[4] > b[1] && b[3] > b[0] && b[5] > b[2]);
  assert.deepEqual(buildSculpture({ detail }).boxes, s.boxes, 'deterministic');
});

test('sculpture: strata never interpenetrate in either pose', () => {
  const s = buildSculpture({});
  assert.equal(P.LIME, 3); assert.equal(BASE_ASSEMBLED.length >= LAYERS && BASE_EXPLODED.length >= LAYERS, true);
  for (let l = 0; l < LAYERS - 1; l++) {
    assert(BASE_EXPLODED[l] > BASE_EXPLODED[l + 1] && BASE_ASSEMBLED[l] > BASE_ASSEMBLED[l + 1], 'ordered top to bottom');
    assert(BASE_EXPLODED[l] + s.bounds[l][1] > BASE_EXPLODED[l + 1] + s.bounds[l + 1][4], `exploded: stratum ${l} clears stratum ${l + 1}`);
  }
  assert(s.boxCount < buildSculpture({ detail: 1 }).boxCount + 1 && buildSculpture({ detail: 0.6 }).boxCount < s.boxCount, 'lower detail has fewer instances');
});
