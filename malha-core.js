// Shared procedural geometry and Canvas 2D renderer. No animation loop.
export const tau = Math.PI * 2;
export const initial = Object.freeze({ yaw: -0.34, pitch: 0.65 });
export const centerline = (t) => {
    const radius = 1.42 + 0.57 * Math.cos(3 * t);
    return [
      radius * Math.cos(2 * t),
      radius * Math.sin(2 * t),
      0.78 * Math.sin(3 * t),
    ];
  };
export const crossProduct = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
export function normalize(v) {
    const length = Math.hypot(...v);
    return v.map((k) => k / length);
  }

export function createGeometry(sections = 96, sides = 18) {
  if (!Number.isInteger(sections) || !Number.isInteger(sides) || sections < 12 || sections > 192 || sides < 6 || sides > 36) throw new RangeError("Unsupported tessellation");
  const vertices = [];
  const faces = [];
  for (let i = 0; i < sections; i++) {
    const t = (tau * i) / sections;
    const c = centerline(t);
    const tangent = normalize(centerline(t + 0.001).map((v, k) => v - c[k]));
    const u = normalize(crossProduct(tangent, [0, 0, 1]));
    const v = crossProduct(tangent, u);
    for (let j = 0; j < sides; j++) {
      const angle = (tau * j) / sides;
      vertices.push(
        c.map(
          (n, k) =>
            n + 0.44 * (u[k] * Math.cos(angle) + v[k] * Math.sin(angle)),
        ),
      );
      const next = (i + 1) % sections,
        side = (j + 1) % sides;
      faces.push([
        i * sides + j,
        next * sides + j,
        next * sides + side,
        i * sides + side,
      ]);
    }
  }

  return { vertices, faces, sections, sides };
}
export function project(vertices, view, cx = 325, cy = 209) {
    const cosY = Math.cos(view.yaw),
      sinY = Math.sin(view.yaw);
    const cosX = Math.cos(view.pitch),
      sinX = Math.sin(view.pitch);
    return vertices.map(([x, y, z]) => {
      const a = x * cosY + z * sinY,
        b = z * cosY - x * sinY;
      const c = y * cosX - b * sinX,
        depth = y * sinX + b * cosX;
      return [
        cx + 68 * (a * 0.98 + c * 0.2),
        cy + 68 * (c * 0.98 - a * 0.2),
        depth,
      ];
    });

}
export function createRenderer(canvas, {construction, overlay} = {}) {
  const graphics = canvas.getContext("2d");
  if (!graphics) return null;
  const width = 620, height = 430, cx = 325, cy = 209;
  const black = "#10110f", lime = "#c5fa36", pink = "#ff338e", yellow = "#f5db36";
  let {vertices, faces, sections, sides} = createGeometry();
  let view = {...initial}, mode = "print", pending = false;
  function layer() {
    const sheet = document.createElement("canvas");
    sheet.width = width;
    sheet.height = height;
    return sheet;
  }
  const frame = layer();
  const model = layer();
  const lines = frame.getContext("2d");
  const surface = model.getContext("2d", { willReadFrequently: true });

  function strokeLine(points, color, weight = 1) {
    lines.beginPath();
    points.forEach(([x, y], i) =>
      i ? lines.lineTo(x, y) : lines.moveTo(x, y),
    );
    lines.strokeStyle = color;
    lines.lineWidth = weight;
    lines.stroke();
  }
  function polygon(points, color) {
    lines.beginPath();
    points.forEach(([x, y], i) =>
      i ? lines.lineTo(x, y) : lines.moveTo(x, y),
    );
    lines.closePath();
    lines.fillStyle = color;
    lines.fill();
  }
  function arc(radius, start, end, color, weight) {
    lines.beginPath();
    lines.arc(cx, cy, radius, (start * Math.PI) / 180, (end * Math.PI) / 180);
    lines.strokeStyle = color;
    lines.lineWidth = weight;
    lines.stroke();
  }
  function cross(x, y, size, color) {
    strokeLine(
      [
        [x - size, y],
        [x + size, y],
      ],
      color,
      2,
    );
    strokeLine(
      [
        [x, y - size],
        [x, y + size],
      ],
      color,
      2,
    );
  }
  function drawFrame() {
    lines.fillStyle = black;
    lines.fillRect(0, 0, width, height);
    // Registration dots and ink tests around the edges of the print.
    for (let x = 40; x < 590; x += 6) {
      for (let y = 35; y < 395; y += 6) {
        const patch =
          (x < 180 && y > 68 && y < 174) || (x > 472 && y > 259 && y < 367);
        if (!patch || (x + y) % 7 === 0) continue;
        lines.fillStyle = (x + y) % 4 === 0 ? "#8e2550" : "#41472c";
        lines.fillRect(x, y, 1.4, 1.4);
      }
    }
    arc(177, -170, 158, "#66792e", 1);
    arc(168, -172, 172, "#363f22", 9);
    [
      [-164, -106],
      [-100, -17],
      [-11, 20],
      [28, 96],
      [106, 153],
      [162, 193],
    ].forEach(([a, b]) => arc(168, a, b, lime, 8));
    arc(158, 36, 141, lime, 2);
    arc(160, -149, -50, yellow, 2);
    arc(182, 119, 186, pink, 2);
    for (let i = 0; i < 120; i++) {
      if (i > 58 && i < 71) continue;
      const t = (i * tau) / 120,
        r = i % 5 === 0 ? 177 : 175;
      strokeLine(
        [
          [cx + r * Math.cos(t), cy + r * Math.sin(t)],
          [cx + (r + 3) * Math.cos(t), cy + (r + 3) * Math.sin(t)],
        ],
        i % 5 === 0 ? lime : "#617137",
      );
    }
    // Off-register triangular screen and clipped signal traces.
    strokeLine(
      [
        [54, 303],
        [98, 229],
        [141, 303],
        [54, 303],
      ],
      "#856d24",
      1,
    );
    strokeLine(
      [
        [64, 299],
        [99, 240],
        [132, 299],
        [64, 299],
      ],
      yellow,
      3,
    );
    polygon(
      [
        [74, 293],
        [99, 251],
        [122, 293],
      ],
      yellow,
    );
    for (let y = 264; y < 292; y += 6) {
      lines.fillStyle = black;
      lines.fillRect(72, y, 22 + (y % 11), 2);
    }
    strokeLine(
      [
        [38, 319],
        [120, 319],
        [136, 303],
        [169, 303],
      ],
      "#a3af58",
      1,
    );
    strokeLine(
      [
        [54, 102],
        [130, 102],
        [150, 88],
        [173, 88],
      ],
      "#849242",
      1,
    );
    strokeLine(
      [
        [448, 105],
        [500, 105],
        [516, 89],
        [576, 89],
      ],
      pink,
      2,
    );
    strokeLine(
      [
        [449, 110],
        [510, 110],
        [526, 94],
        [583, 94],
      ],
      "#76314b",
      1,
    );
    polygon(
      [
        [140, 37],
        [198, 37],
        [190, 45],
        [133, 45],
      ],
      pink,
    );
    for (let i = 0; i < 5; i++) {
      polygon(
        [
          [139 + i * 10, 37],
          [142 + i * 10, 37],
          [149 + i * 10, 45],
          [146 + i * 10, 45],
        ],
        black,
      );
    }
    for (let i = 0; i < 3; i++) {
      const x = 525 + i * 10;
      polygon(
        [
          [x, 151],
          [x + 6, 151],
          [x + 12, 157],
          [x + 6, 163],
          [x, 163],
          [x + 6, 157],
        ],
        pink,
      );
    }
    for (let i = 0; i < 20; i++) {
      const x = 446 + i * 3.6;
      lines.fillStyle = i % 4 === 0 ? yellow : "#797843";
      lines.fillRect(x, 371, i % 3 === 0 ? 2 : 1, 7 + (i % 3) * 3);
    }
    cross(98, 171, 5, lime);
    cross(516, 41, 6, pink);
    cross(405, 392, 4, lime);
    strokeLine(
      [
        [565, 271],
        [585, 271],
        [585, 289],
      ],
      "#858979",
    );
    strokeLine(
      [
        [75, 356],
        [75, 371],
        [88, 371],
      ],
      pink,
    );
  }


  function drawModel() {
    if (construction?.({surface, mode, vertices, faces, sections, sides, view})) return;
    const points = project(vertices, view);
    const sorted = faces
      .map((face) => ({
        face,
        z: face.reduce((sum, id) => sum + points[id][2], 0),
      }))
      .sort((a, b) => a.z - b.z);
    surface.clearRect(0, 0, width, height);
    for (const { face } of sorted) {
      const [a, b, c, d] = face.map((id) => points[id]);
      const normal = normalize(
        crossProduct(
          [(b[0] - a[0]) / 68, (b[1] - a[1]) / 68, b[2] - a[2]],
          [(d[0] - a[0]) / 68, (d[1] - a[1]) / 68, d[2] - a[2]],
        ),
      );
      const sign = normal[2] < 0 ? -1 : 1;
      const intensity = Math.round(
        255 *
          Math.min(
            0.98,
            Math.max(
              0.08,
              0.32 +
                sign * (-normal[0] * 0.3 - normal[1] * 0.56 + normal[2] * 0.48),
            ),
          ),
      );
      surface.beginPath();
      surface.moveTo(a[0], a[1]);
      surface.lineTo(b[0], b[1]);
      surface.lineTo(c[0], c[1]);
      surface.lineTo(d[0], d[1]);
      surface.closePath();
      if (mode === "print" || mode === "lit") {
        surface.fillStyle = `rgb(${intensity},${intensity},${intensity})`;
        surface.strokeStyle = surface.fillStyle;
        surface.lineWidth = 0.75;
      } else {
        surface.fillStyle = black;
        surface.strokeStyle = `rgb(${Math.min(255, 90 + intensity)},${Math.round(intensity * 0.21)},${64 + Math.round(intensity * 0.37)})`;
        surface.lineWidth = 0.9;
      }
      surface.fill();
      surface.stroke();
    }
    overlay?.({surface, points, faces});
    if (mode === "print") applyHalftone();
  }
  function applyHalftone() {
    const area = { x: cx - 180, y: cy - 180, w: 360, h: 360 };
    const pixels = surface.getImageData(area.x, area.y, area.w, area.h);
    const data = pixels.data;
    for (let y = 0; y < area.h; y++)
      for (let x = 0; x < area.w; x++) {
        const index = (y * area.w + x) * 4;
        if (!data[index + 3]) continue;
        const shade = data[index] / 255;
        const row = Math.floor(y / 5);
        const dx = ((x + (row % 2) * 2.5) % 5) - 2.5,
          dy = (y % 5) - 2.5;
        const bright = dx * dx + dy * dy < shade * 12.4;
        const light = shade > 0.84 && bright;
        data[index] = bright ? 255 : 37 + Math.round(36 * shade);
        data[index + 1] = bright ? (light ? 102 : 38) : 9;
        data[index + 2] = bright ? (light ? 165 : 131) : 28;
      }
    surface.putImageData(pixels, area.x, area.y);
  }
  function draw() {
    pending = false;
    drawModel();
    graphics.drawImage(frame, 0, 0);
    graphics.drawImage(model, 0, 0);
    // Fixed print misregistration. The image only moves in response to input.
    for (const [x, y, w, h, shift] of [
      [129, 129, 278, 3, -13],
      [218, 188, 243, 4, 12],
      [256, 194, 202, 2, -8],
      [234, 244, 230, 3, 14],
      [152, 280, 189, 2, -9],
    ]) {
      graphics.drawImage(canvas, x, y, w, h, x + shift, y, w, h);
    }
    graphics.fillStyle = pink;
    graphics.fillRect(434, 188, 100, 2);
    graphics.fillStyle = yellow;
    graphics.fillRect(106, 280, 60, 1);
  }

  function redraw() {if (!pending) {pending=true; requestAnimationFrame(draw);}}
  function set(yaw, pitch, nextMode = mode) { view={yaw,pitch}; mode=nextMode; }
  function reset() {view={...initial}; redraw();}
  function tessellate(n,m) {({vertices, faces, sections, sides}=createGeometry(n,m)); redraw();}
  drawFrame();
  return { draw, redraw, set, reset, tessellate,
    get view() {return {...view};}, get mode() {return mode;} };
}

export function bindInteraction(canvas, renderer) {
  let drag=null;
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,...renderer.view};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id || !event.isPrimary) return;
    renderer.set(drag.yaw+(event.clientX-drag.x)*.012, drag.pitch+(event.clientY-drag.y)*.012); renderer.redraw();
  });
  const finish=event=>{if (drag && event.pointerId===drag.id) drag=null;};
  canvas.addEventListener("pointerup",finish);
  canvas.addEventListener("pointercancel",finish);
  canvas.addEventListener("lostpointercapture",finish);
  canvas.addEventListener("keydown",event=>{
    const view=renderer.view, step=.16;
    switch(event.key) {
      case "ArrowLeft": view.yaw-=step;break; case "ArrowRight":view.yaw+=step;break;
      case "ArrowUp":view.pitch-=step;break;case "ArrowDown":view.pitch+=step;break;
      case "Home":renderer.reset();event.preventDefault();return;default:return;
    }
    event.preventDefault();renderer.set(view.yaw,view.pitch);renderer.redraw();
  });
}
