// Etapa 11.1 — gera a imagem estática do núcleo a partir do próprio renderizador WebGL2 (via bench.html).
// Uso (a partir de caayu-portifolio/), com servidor estático na raiz do repositório (porta 4311):
//   node github-pages/docs/evidence/hero-reimagined/tools/still.mjs github-pages/hero/core-still.webp 1100 1449 0.8
//   node github-pages/docs/evidence/hero-reimagined/tools/still.mjs github-pages/hero/core-still-640.webp 640 843 0.75
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { writeFileSync } from 'node:fs';
const require = createRequire(path.resolve('.audit-tools/package.json'));
const playwright = await import(pathToFileURL(require.resolve('playwright')).href);
const chromium = playwright.chromium ?? playwright.default.chromium;
const [,, out, w = 1100, h = 1449, quality = 0.9, base = 'http://127.0.0.1:4311'] = process.argv;
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })).newPage();
// Quadro da torre = 62,5% × 89,3% da imagem (1,6 × e 1,12 × o quadro, como em hero.css).
await p.goto(`${base}/docs/evidence/hero-reimagined/tools/bench.html?t=0&fx=0.1875&fy=0&fw=0.625&fh=0.8929`, { waitUntil: 'load' });
await p.waitForFunction('window.ready === true');
const url = await p.evaluate((q) => { window.core.render(); return document.querySelector('#c').toDataURL('image/webp', q); }, +quality);
const data = Buffer.from(url.split(',')[1], 'base64');
writeFileSync(out, data);
console.log(out, url.slice(0, 22), data.length, 'bytes');
await b.close();
