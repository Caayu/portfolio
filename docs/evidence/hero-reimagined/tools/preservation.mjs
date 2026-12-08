// Etapa 11.1 — regressão dirigida: tudo o que não é hero deve continuar idêntico à base cde0d54.
// Uso (a partir de caayu-portifolio/): node github-pages/docs/evidence/hero-reimagined/tools/preservation.mjs <urlBase> <urlAtual>
//   ex.: node …/preservation.mjs http://127.0.0.1:4312/.audit-tools/hero11/baseline http://127.0.0.1:4312/github-pages
// Compara, pixel a pixel: o cabeçalho e cada seção das homes abaixo do hero (5 viewports, PT/EN),
// e as páginas inteiras do laboratório e dos cinco estudos (2 viewports, PT/EN).
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(path.resolve('.audit-tools/package.json'));
const playwright = await import(pathToFileURL(require.resolve('playwright')).href);
const chromium = playwright.chromium ?? playwright.default.chromium;
const [,, BEFORE, AFTER] = process.argv;
const OUT = 'github-pages/docs/evidence/hero-reimagined/metrics/preservation.json';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const differ = await browser.newPage();
// Diferença calculada no navegador: fração de pixels diferentes e erro médio por canal.
async function diff(a, b) {
  if (a.equals(b)) return { changedFraction: 0, meanChannelError: 0, sameSize: true };
  return differ.evaluate(async ([x, y]) => {
    const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); return i; };
    const [p, q] = [await load(x), await load(y)];
    if (p.width !== q.width || p.height !== q.height) return { changedFraction: 1, meanChannelError: 255, sameSize: false, sizes: [[p.width, p.height], [q.width, q.height]] };
    const px = (i) => { const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
    const d1 = px(p), d2 = px(q); let changed = 0, sum = 0;
    for (let i = 0; i < d1.length; i += 4) { const e = Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]); if (e) changed++; sum += e; }
    return { changedFraction: changed / (d1.length / 4), meanChannelError: sum / (d1.length / 4 * 3), sameSize: true };
  }, [a.toString('base64'), b.toString('base64')]);
}
const rows = [];
async function page(base, url, w, h, hideHero = false) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500, reducedMotion: 'reduce' });
  const p = await context.newPage();
  await p.goto(base + url, { waitUntil: 'load' });
  // O hero mudou de altura; ocultá-lo nas duas versões põe todo o resto na mesma posição inteira,
  // de modo que qualquer diferença restante é do conteúdo e não de arredondamento subpixel.
  if (hideHero) await p.addStyleTag({ content: 'main > section:first-of-type { display: none !important }' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; } await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  await p.waitForTimeout(500);
  return { context, p };
}
// Homes: cabeçalho + cada seção abaixo do hero + rodapé.
for (const [lang, url] of [['pt', '/index.html'], ['en', '/en/index.html']]) for (const [w, h] of [[1920, 1080], [1440, 900], [768, 1024], [390, 844], [320, 568]]) {
  const a = await page(BEFORE, url, w, h, true), b = await page(AFTER, url, w, h, true);
  const parts = await b.p.evaluate(() => ['header.topbar', ...[...document.querySelectorAll('main > section')].slice(1).map((s) => (s.id ? '#' + s.id : 'main > section.' + s.className.split(' ')[0])), 'footer'].filter((s) => document.querySelector(s)));
  for (const sel of parts) {
    const ea = a.p.locator(sel).first(), eb = b.p.locator(sel).first();
    if (!(await ea.count())) { rows.push({ page: `${lang} home`, viewport: `${w}×${h}`, part: sel, missingInBaseline: true }); continue; }
    const r = await diff(await ea.screenshot(), await eb.screenshot());
    rows.push({ page: `${lang} home`, viewport: `${w}×${h}`, part: sel, ...r });
  }
  await a.context.close(); await b.context.close();
}
// Demais páginas: inteiras.
const others = ['/lab/toroidal-knot/index.html', '/projects/agi-engine/index.html', '/projects/vale-verde/index.html', '/projects/cerne/index.html', '/projects/material-studio/index.html', '/projects/vendaguard/index.html'];
for (const prefix of ['', '/en']) for (const url of others) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const a = await page(BEFORE, prefix + url, w, h), b = await page(AFTER, prefix + url, w, h);
  const r = await diff(await a.p.screenshot({ fullPage: true }), await b.p.screenshot({ fullPage: true }));
  rows.push({ page: prefix + url, viewport: `${w}×${h}`, part: 'página inteira', ...r });
  await a.context.close(); await b.context.close();
}
await browser.close();
// Ruído de rasterização: até 0,001% dos pixels (algumas dezenas em páginas de milhões de pixels).
const NOISE = 1e-5;
const changed = rows.filter((r) => !(r.changedFraction <= NOISE));
const exact = rows.filter((r) => r.changedFraction === 0).length;
await fs.writeFile(OUT, JSON.stringify({ date: new Date().toISOString(), baseline: 'cde0d54', comparisons: rows.length, pixelIdentical: exact, withinNoise: rows.length - changed.length - exact, noiseThreshold: NOISE, changed, rows }, null, 2) + '\n');
console.log(`${rows.length - changed.length}/${rows.length} comparações preservadas (${exact} idênticas pixel a pixel, ${rows.length - changed.length - exact} dentro do ruído ≤ ${NOISE * 100}% dos pixels)`);
for (const r of changed) console.log('  ≠', r.page, r.viewport, r.part, JSON.stringify({ f: r.changedFraction, e: r.meanChannelError, sizes: r.sizes, missing: r.missingInBaseline }));
