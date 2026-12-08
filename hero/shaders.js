// GLSL ES 3.00 sources for the hero renderer.
// One instanced program draws every box and cylinder; a depth-only variant fills the shadow map.

const INSTANCE = /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec2 aUV;
layout(location=3) in vec4 iA;   // centre.xyz, yaw
layout(location=4) in vec4 iB;   // size.xyz, layer
layout(location=5) in vec4 iC;   // fill, line, style, seed
layout(location=6) in vec4 iD;   // pop, phase, popAxis + 4·flowAxis, flowPhase | link top

uniform mat4 uViewProj;
uniform vec4 uLayerA[5];         // baseY, yaw, reveal, lift
uniform vec4 uLayerB[5];         // activity envelope, activity wave, dim, —
uniform float uPxWorld;          // world units covered by one device pixel

vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x); }

// Returns the world position; writes the per-instance values shared by both passes.
vec3 place(out vec3 normal, out float glow, out vec3 size) {
  int layer = int(iB.w + 0.5);
  vec4 LA = uLayerA[layer], LB = uLayerB[layer];
  size = max(iB.xyz, vec3(uPxWorld * 1.2));          // hairlines never fall below ~1 px
  vec3 centre = iA.xyz;
  float d = (LB.y - iD.y) / 0.17;
  glow = iD.x != 0.0 ? LB.x * exp(-d * d) : 0.0;
  float axis = mod(iD.z, 4.0);
  centre += (axis < 0.5 ? vec3(1, 0, 0) : axis < 1.5 ? vec3(0, 1, 0) : vec3(0, 0, 1)) * iD.x * glow;
  normal = rotY(rotY(aNor, iA.w), LA.y);
  vec3 p;
  if (iC.z > 2.5 && iC.z < 3.5) {                     // LINK: stretched between two strata
    vec4 UA = uLayerA[max(layer - 1, 0)];
    float open = smoothstep(0.72, 1.0, min(LA.z, UA.z));
    float yb = LA.x + LA.w + centre.y - 0.5 * iB.y;
    float yt = UA.x + UA.w + iD.w;
    p = vec3(centre.x + aPos.x * size.x * open, mix(yb, mix(yb, yt, open), aPos.y + 0.5), centre.z + aPos.z * size.z * open);
  } else {
    // Arrival: each part condenses from above and outside, staggered by its seed.
    float r = clamp(LA.z * 1.75 - iC.w * 0.75, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - r, 4.0);
    p = centre + rotY(aPos * size, iA.w) * smoothstep(0.0, 0.3, r);
    p += (1.0 - e) * vec3(centre.x * 0.55, 1.7 + iC.w * 1.6, centre.z * 0.55);
    p = rotY(p, LA.y * e + (1.0 - e) * (iC.w - 0.5) * 1.4);
    p.y += LA.x + LA.w;
  }
  return p;
}
`;

export const MAIN_VS = /* glsl */ `#version 300 es
precision highp float;
${INSTANCE}
uniform mat4 uShadowMat;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vObjN;
out vec2 vUV;
out vec3 vLocal;
out vec3 vShadow;
flat out vec3 vSize;
flat out vec4 vC;
flat out vec4 vD;
flat out vec4 vLB;
flat out float vGlow;
void main() {
  vec3 n, size; float glow;
  vec3 p = place(n, glow, size);
  vWorld = p; vNormal = n; vObjN = aNor; vUV = aUV; vLocal = aPos; vSize = size;
  vC = iC; vD = iD; vGlow = glow;
  vLB = uLayerB[int(iB.w + 0.5)];
  vShadow = (uShadowMat * vec4(p + n * 0.035, 1.0)).xyz * 0.5 + 0.5;
  gl_Position = uViewProj * vec4(p, 1.0);
}`;

export const SHADOW_VS = /* glsl */ `#version 300 es
precision highp float;
${INSTANCE}
void main() {
  vec3 n, size; float glow;
  gl_Position = uViewProj * vec4(place(n, glow, size), 1.0);
}`;

export const SHADOW_FS = /* glsl */ `#version 300 es
precision mediump float;
void main() {}`;

export const MAIN_FS = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vWorld;
in vec3 vNormal;
in vec3 vObjN;
in vec2 vUV;
in vec3 vLocal;
in vec3 vShadow;
flat in vec3 vSize;
flat in vec4 vC;
flat in vec4 vD;
flat in vec4 vLB;
flat in float vGlow;

uniform sampler2DShadow uShadow;
uniform float uShadowTexel;
uniform vec3 uLight;            // unit vector towards the light
uniform vec3 uCam;
uniform float uLine;            // outline width, device px
uniform float uTone;            // halftone pitch, world units
uniform float uRound;           // 1 while drawing cylinders
uniform float uTime;
uniform vec4 uPulse;            // y, width, strength, flow gain
uniform vec4 uWire;             // sweep y, softness, amount, sweep glow
uniform float uFloor;           // 1 while drawing the ground plane
out vec4 o;

const vec3 PAL[8] = vec3[8](
  vec3(0.063, 0.067, 0.059),    // 0 page black   #10110f
  vec3(0.106, 0.110, 0.094),    // 1 panel        #1b1c18
  vec3(0.957, 0.945, 0.906),    // 2 warm white   #f4f1e7
  vec3(0.773, 0.980, 0.212),    // 3 lime         #c5fa36
  vec3(1.000, 0.200, 0.557),    // 4 magenta      #ff338e
  vec3(0.961, 0.859, 0.212),    // 5 yellow       #f5db36
  vec3(0.470, 0.480, 0.420),    // 6 grey
  vec3(0.300, 0.340, 0.180));   // 7 olive

// Rotated dot screen with analytic antialiasing and a band limit:
// when the pitch approaches the pixel size the pattern resolves to its mean coverage,
// so the screen never shimmers or produces moiré under motion.
float halftone(vec2 q, float coverage) {
  vec2 p = mat2(0.7071, -0.7071, 0.7071, 0.7071) * q / uTone;
  vec2 fw = fwidth(p);
  float f = max(fw.x, fw.y);
  float dist = length(fract(p) - 0.5);
  float radius = sqrt(clamp(coverage, 0.0, 0.7) * 0.3183);
  float dots = 1.0 - smoothstep(radius - f * 0.75, radius + f * 0.75, dist);
  return mix(dots, coverage, smoothstep(0.3, 0.62, f));
}

float shadow() {
  vec3 s = vShadow;
  if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 || s.z > 1.0) return 1.0;
  float t = uShadowTexel, a = 0.0;
  a += texture(uShadow, vec3(s.xy + t * vec2(-0.75, -0.25), s.z));
  a += texture(uShadow, vec3(s.xy + t * vec2( 0.25, -0.75), s.z));
  a += texture(uShadow, vec3(s.xy + t * vec2( 0.75,  0.25), s.z));
  a += texture(uShadow, vec3(s.xy + t * vec2(-0.25,  0.75), s.z));
  return a * 0.25;
}

void main() {
  float lit = shadow();

  if (uFloor > 0.5) {
    // Ground: a faint construction grid that the sculpture's shadow erases.
    vec2 g = vWorld.xz / 0.55;
    vec2 a = abs(fract(g - 0.5) - 0.5) / max(fwidth(g), 1e-5);
    float line = 1.0 - clamp(min(a.x, a.y) - 0.1, 0.0, 1.0);
    float r = length(vWorld.xz);
    float fade = 1.0 - smoothstep(2.4, 5.2, r);
    float alpha = line * fade * mix(0.0, 0.5, lit);
    o = vec4(PAL[7] * alpha, alpha);
    return;
  }

  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCam - vWorld);
  float tone = clamp((dot(N, uLight) + 0.2) / 0.95, 0.0, 1.0) * mix(0.34, 1.0, lit);
  tone = clamp(tone + 0.08 * N.y, 0.0, 1.0);

  // Face-anchored screen coordinates (metric, before any rotation).
  vec3 m = vLocal * vSize, an = abs(vObjN);
  vec2 q = an.y > 0.5 ? m.xz
         : uRound > 0.5 ? vec2(atan(vLocal.x, vLocal.z) * vSize.x * 0.5, m.y)
         : an.x > 0.5 ? m.zy : m.xy;

  // Outline: constant width in pixels, never more than a fraction of a small face.
  vec2 facePx = 1.0 / max(fwidth(vUV), vec2(1e-5));
  vec2 edge = min(vUV, 1.0 - vUV) * facePx;
  float w = min(uLine, 0.2 * min(facePx.x, facePx.y));
  float e = uRound > 0.5 && an.y < 0.5 ? edge.y : min(edge.x, edge.y);
  float ink = 1.0 - smoothstep(w - 0.6, w + 0.6, e);
  // Cylinder silhouettes. The derivative is taken outside the branch: it must be defined everywhere.
  float ndv = abs(dot(N, V)), ndvW = fwidth(ndv);
  if (uRound > 0.5 && an.y < 0.5) ink = max(ink, 1.0 - smoothstep(0.0, 1.0, ndv / max(ndvW * uLine * 1.1, 1e-5) - 0.4));

  int fillI = int(vC.x + 0.5), lineI = int(vC.y + 0.5);
  float style = vC.z;
  vec3 fill = PAL[fillI], lineC = PAL[lineI], col, idc = fill;

  if (style < 0.5) {                                   // SOLID: colour plate + black screen
    float dots = halftone(q, clamp((0.68 - tone) / 0.68, 0.0, 1.0) * 0.56);
    col = mix(fill * mix(0.84, 1.0, smoothstep(0.55, 0.95, tone)), PAL[0], dots);
    col = mix(col, vec3(1.0), vGlow * 0.3);
  } else if (style < 1.5) {                            // INK: dark panel, accent screen in the lights
    float dots = halftone(q, smoothstep(0.8, 1.0, tone) * 0.16);
    col = mix(PAL[1] * mix(0.66, 1.25, tone), lineC * 0.8, dots);
    col = mix(col, lineC, vGlow * 0.92);
    idc = lineC;
  } else {                                             // EMIT / LINK: conductors
    float axis = floor(vD.z / 4.0);
    col = fill;
    if (axis > 0.5) {
      float s = axis < 1.5 ? m.x : axis < 2.5 ? vWorld.y : m.z;
      float dash = fract(s * 0.85 - uTime * 0.5 + vD.w * step(style, 2.5));
      float on = smoothstep(0.0, 0.06, dash) * (1.0 - smoothstep(0.2, 0.3, dash));
      float band = exp(-pow((vWorld.y - uPulse.x) / uPulse.y, 2.0)) * uPulse.z;
      float gain = axis > 1.5 && axis < 2.5 ? band : on * max(vLB.x, uPulse.w);
      col = mix(fill * 0.56, mix(fill, vec3(1.0), 0.45), clamp(gain, 0.0, 1.0));
    }
  }
  col = mix(col, lineC, ink * step(style, 1.5));

  // Passing section plane: edges light up where the request currently is.
  float band = exp(-pow((vWorld.y - uPulse.x) / (uPulse.y * 0.55), 2.0)) * uPulse.z;
  col = mix(col, PAL[3], band * ink * 0.85 * step(style, 1.5));

  // Unfocused strata recede to a dark monochrome.
  float g = dot(col, vec3(0.3, 0.59, 0.11));
  col = mix(col, PAL[0] + vec3(g) * 0.2, vLB.z * 0.86);

  // Mesh state: hidden-line drawing in the colour of each domain, revealed by a sweep.
  float wf = uWire.z * (1.0 - smoothstep(uWire.x - uWire.y, uWire.x + uWire.y, vWorld.y));
  float wInk = style > 1.5 ? 1.0 : ink;
  vec3 wire = mix(PAL[0], mix(idc, PAL[0], vLB.z * 0.7), wInk);
  col = mix(col, wire, wf);
  float sweep = exp(-pow((vWorld.y - uWire.x) / 0.07, 2.0)) * uWire.w;
  col = mix(col, PAL[3], sweep * 0.9);

  o = vec4(col, 1.0);
}`;

export const LINE_VS = /* glsl */ `#version 300 es
precision highp float;
layout(location=0) in vec2 aP;      // device pixels, origin top-left
layout(location=1) in vec4 aColor;
uniform vec2 uRes;
out vec4 vColor;
void main() {
  vColor = aColor;
  gl_Position = vec4(aP.x / uRes.x * 2.0 - 1.0, 1.0 - aP.y / uRes.y * 2.0, 0.0, 1.0);
}`;

export const LINE_FS = /* glsl */ `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 o;
void main() { o = vec4(vColor.rgb * vColor.a, vColor.a); }`;
