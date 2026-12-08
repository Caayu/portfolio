// Hand-written WebGL2 renderer for the hero sculpture.
// Two instanced draws (boxes, cylinders) per pass, one shadow pass, one main pass,
// a ground quad and a small dynamic batch of screen-space callout lines.
// All per-frame state arrives as uniforms: instance buffers are uploaded once.
import { MAIN_VS, MAIN_FS, SHADOW_VS, SHADOW_FS, LINE_VS, LINE_FS } from './shaders.js';
import { FLOATS } from './sculpture.js';
import { lookAt, orthographic, multiply } from './math.js';

const MAX_LINE_VERTS = 6 * 96;

function unitBox() {
  // 24 vertices: position, normal, face uv. Faces are wound counter-clockwise seen from outside.
  const faces = [
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
  ];
  const v = [], idx = [];
  faces.forEach(([n, u, w], f) => {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
      v.push((n[0] + a * u[0] + b * w[0]) / 2, (n[1] + a * u[1] + b * w[1]) / 2, (n[2] + a * u[2] + b * w[2]) / 2,
        n[0], n[1], n[2], (a + 1) / 2, (b + 1) / 2);
    idx.push(f * 4, f * 4 + 1, f * 4 + 2, f * 4, f * 4 + 2, f * 4 + 3);
  });
  return { vertices: new Float32Array(v), indices: new Uint16Array(idx) };
}

function unitCylinder(segments = 32) {
  // Diameter 1, height 1. Smooth side normals; caps carry a radial uv so the rim can be inked.
  const v = [], idx = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
    v.push(x / 2, -0.5, z / 2, x, 0, z, 0.5, 0, x / 2, 0.5, z / 2, x, 0, z, 0.5, 1);
  }
  for (let i = 0; i < segments; i++) { const k = i * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); }
  for (const y of [0.5, -0.5]) {
    const centre = v.length / 8;
    v.push(0, y, 0, 0, y * 2, 0, 0.5, 0.5);
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      v.push(Math.cos(a) / 2, y, Math.sin(a) / 2, 0, y * 2, 0, 0.5, 0);
    }
    for (let i = 0; i < segments; i++)
      y > 0 ? idx.push(centre, centre + 2 + i, centre + 1 + i) : idx.push(centre, centre + 1 + i, centre + 2 + i);
  }
  return { vertices: new Float32Array(v), indices: new Uint16Array(idx) };
}

export function createRenderer(canvas, scene, { shadowSize = 2048, profile = false, onLost, onRestored } = {}) {
  // hero.js asks for the context first, with these same attributes, to decide between the
  // renderer and the static image; this call then returns that context.
  const gl = canvas.getContext('webgl2', {
    alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false,
    preserveDrawingBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const lightView = new Float32Array(16), lightProj = new Float32Array(16), shadowMat = new Float32Array(16);
  const lineData = new Float32Array(MAX_LINE_VERTS * 6);
  const floorInstance = new Float32Array([0, -0.46, 0, 0, 14, 0.02, 14, 4, 0, 0, 4, 0, 0, 0, 1, 0]);
  let r = null, lost = false, timer = null, pendingQuery = null, gpuMs = -1;

  function compile(vsSource, fsSource) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vsSource], [gl.FRAGMENT_SHADER, fsSource]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      const logs = gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n');
      throw new Error(`Hero shader: ${gl.getProgramInfoLog(program)}\n${logs}`);
    }
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(program, i).name.replace(/\[0\]$/, '');
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    return { program, uniforms };
  }

  function instancedMesh(mesh, instances) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    for (const [loc, size, offset] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) {
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 32, offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, instances, gl.STATIC_DRAW);
    for (let k = 0; k < 4; k++) {
      gl.enableVertexAttribArray(3 + k);
      gl.vertexAttribPointer(3 + k, 4, gl.FLOAT, false, FLOATS * 4, k * 16);
      gl.vertexAttribDivisor(3 + k, 1);
    }
    gl.bindVertexArray(null);
    return { vao, indexCount: mesh.indices.length, instanceCount: instances.length / FLOATS };
  }

  function init() {
    const main = compile(MAIN_VS, MAIN_FS), shadow = compile(SHADOW_VS, SHADOW_FS), line = compile(LINE_VS, LINE_FS);
    const box = unitBox(), cylinder = unitCylinder();
    const meshes = [instancedMesh(box, scene.boxes), instancedMesh(cylinder, scene.cylinders)];
    const floor = instancedMesh(box, floorInstance);

    const size = Math.min(shadowSize, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    const depth = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const lineVao = gl.createVertexArray(), lineBuffer = gl.createBuffer();
    gl.bindVertexArray(lineVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, lineData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
    gl.bindVertexArray(null);

    gl.useProgram(main.program);
    gl.uniform1i(main.uniforms.uShadow, 0);
    gl.uniform1f(main.uniforms.uShadowTexel, 1 / size);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    timer = profile ? gl.getExtension('EXT_disjoint_timer_query_webgl2') : null;
    return { main, shadow, line, meshes, floor, depth, fbo, size, lineVao, lineBuffer };
  }

  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); lost = true; pendingQuery = null; onLost?.(); });
  canvas.addEventListener('webglcontextrestored', () => { r = init(); lost = false; onRestored?.(); });
  r = init();

  function layerUniforms(program, f) {
    gl.uniform4fv(program.uniforms.uLayerA, f.layerA);
    gl.uniform4fv(program.uniforms.uLayerB, f.layerB);
    gl.uniform1f(program.uniforms.uPxWorld, f.pxWorld);
  }

  /* f: { viewProj, cam, light, centre, radius, layerA, layerB, pxWorld, line, tone, time,
          pulse, wire, floor, lineCount } — typed arrays owned and reused by the caller. */
  function render(f) {
    if (lost || !r) return false;
    if (timer && !pendingQuery) {
      pendingQuery = gl.createQuery();
      gl.beginQuery(timer.TIME_ELAPSED_EXT, pendingQuery);
      pendingQuery.open = true;
    }

    // Shadow pass: orthographic light fitted to the sculpture's bounding sphere.
    const R = f.radius, c = f.centre, L = f.light;
    lookAt(lightView, c[0] + L[0] * R * 2, c[1] + L[1] * R * 2, c[2] + L[2] * R * 2, c[0], c[1], c[2]);
    orthographic(lightProj, R, R, 0.1, R * 4);
    multiply(shadowMat, lightProj, lightView);
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.fbo);
    gl.viewport(0, 0, r.size, r.size);
    gl.depthMask(true); gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(r.shadow.program);
    gl.uniformMatrix4fv(r.shadow.uniforms.uViewProj, false, shadowMat);
    layerUniforms(r.shadow, f);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
    for (const mesh of r.meshes) {
      gl.bindVertexArray(mesh.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0, mesh.instanceCount);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);

    // Main pass into the multisampled default framebuffer.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u = r.main.uniforms;
    gl.useProgram(r.main.program);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r.depth);
    gl.uniformMatrix4fv(u.uViewProj, false, f.viewProj);
    gl.uniformMatrix4fv(u.uShadowMat, false, shadowMat);
    layerUniforms(r.main, f);
    gl.uniform3fv(u.uLight, f.light); gl.uniform3fv(u.uCam, f.cam);
    gl.uniform1f(u.uLine, f.line); gl.uniform1f(u.uTone, f.tone); gl.uniform1f(u.uTime, f.time);
    gl.uniform4fv(u.uPulse, f.pulse); gl.uniform4fv(u.uWire, f.wire);
    gl.uniform1f(u.uFloor, 0);
    r.meshes.forEach((mesh, i) => {
      gl.uniform1f(u.uRound, i);
      gl.bindVertexArray(mesh.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0, mesh.instanceCount);
    });
    if (f.floor) {
      gl.uniform1f(u.uFloor, 1); gl.uniform1f(u.uRound, 0);
      gl.enable(gl.BLEND); gl.depthMask(false);
      gl.bindVertexArray(r.floor.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, r.floor.indexCount, gl.UNSIGNED_SHORT, 0, 1);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }

    // Callout lines, in device pixels, above everything.
    if (f.lineCount > 0) {
      gl.useProgram(r.line.program);
      gl.uniform2f(r.line.uniforms.uRes, canvas.width, canvas.height);
      gl.bindVertexArray(r.lineVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, r.lineBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lineData, 0, f.lineCount * 6);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, f.lineCount);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);

    if (timer && pendingQuery?.open) { gl.endQuery(timer.TIME_ELAPSED_EXT); pendingQuery.open = false; }
    return true;
  }

  // Non-blocking read of the last finished GPU timer query, in milliseconds (−1 when unavailable).
  function pollGpu() {
    if (!timer || !pendingQuery || pendingQuery.open) return gpuMs;
    if (gl.getQueryParameter(pendingQuery, gl.QUERY_RESULT_AVAILABLE)) {
      if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) gpuMs = gl.getQueryParameter(pendingQuery, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(pendingQuery); pendingQuery = null;
    }
    return gpuMs;
  }

  // Appends a screen-space segment (device px) as two triangles into the reused line batch.
  function segment(count, x0, y0, x1, y1, width, cr, cg, cb, ca) {
    if (count + 6 > MAX_LINE_VERTS) return count;
    let nx = y0 - y1, ny = x1 - x0;
    const l = Math.hypot(nx, ny) || 1; nx = (nx / l) * width / 2; ny = (ny / l) * width / 2;
    let o = count * 6;
    // Two triangles: (a, b, c) and (a, c, d), written without temporaries.
    for (let i = 0; i < 6; i++) {
      const end = i === 2 || i === 4 || i === 5, side = i === 1 || i === 2 || i === 4 ? -1 : 1;
      lineData[o++] = (end ? x1 : x0) + side * nx; lineData[o++] = (end ? y1 : y0) + side * ny;
      lineData[o++] = cr; lineData[o++] = cg; lineData[o++] = cb; lineData[o++] = ca;
    }
    return count + 6;
  }

  function resize(width, height) {
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; return true; }
    return false;
  }

  return {
    gl, render, resize, segment, pollGpu,
    get lost() { return lost; },
    get samples() { return gl.getParameter(gl.SAMPLES); },
    get shadowSize() { return r?.size ?? 0; },
    info() {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      return { renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'n/d', samples: gl.getParameter(gl.SAMPLES),
        shadow: r?.size, timer: !!timer, instances: scene.boxCount + scene.cylinderCount };
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
