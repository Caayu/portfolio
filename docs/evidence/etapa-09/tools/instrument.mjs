// Diagnostic source transform: timers are deliberately absent from the shipped renderer.
export function instrument(source, shared = false) {
  source = source.replace('function drawModel() {', 'function drawModel() { probe.getImageData = 0; probe.halftone = 0; probe.putImageData = 0; let tick = performance.now();');
  source = source.replace('const sorted = faces', 'probe.transform = performance.now() - tick; tick = performance.now();\n    const sorted = faces');
  source = source.replace('surface.clearRect(0, 0, width, height);', 'probe.sort = performance.now() - tick; probe.paths = 0; probe.raster = 0;\n    surface.clearRect(0, 0, width, height);');
  source = source.replace('for (const { face } of sorted) {', 'for (const { face } of sorted) { tick = performance.now();');
  source = source.replace('surface.fill();\n      surface.stroke();', 'probe.paths += performance.now() - tick; tick = performance.now();\n      surface.fill();\n      surface.stroke();\n      probe.raster += performance.now() - tick;');
  source = source.replace('const pixels = surface.getImageData', 'let tick = performance.now();\n    const pixels = surface.getImageData');
  source = source.replace('const data = pixels.data;', 'probe.getImageData = performance.now() - tick; tick = performance.now();\n    const data = pixels.data;');
  source = source.replace('surface.putImageData(pixels, area.x, area.y);', 'probe.halftone = performance.now() - tick; tick = performance.now();\n    surface.putImageData(pixels, area.x, area.y);\n    probe.putImageData = performance.now() - tick;');
  source = source.replace('drawModel();\n    graphics.drawImage', 'drawModel();\n    const composeStart = performance.now();\n    graphics.drawImage');
  source = source.replace('graphics.fillRect(106, 280, 60, 1);', 'graphics.fillRect(106, 280, 60, 1);\n    probe.compose = performance.now() - composeStart;');
  if (shared) {
    source = source.replace('const width = 620', 'const probe = {};\n  const width = 620');
    source = source.replace('return { draw,', 'return { probe, draw,');
  } else {
    source = source.replace('const width = 620;', 'const probe = {};\n  const width = 620;');
    source = source.replace('drawFrame();\n  draw();', `window.rendererProbe = { probe, draw, set: (y, p, m) => { view = {yaw:y, pitch:p}; mode=m; } };\n  drawFrame();\n  draw();`);
  }
  return source;
}
