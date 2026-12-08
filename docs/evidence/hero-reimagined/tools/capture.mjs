// Etapa 11.1 — gera as capturas de evidência do hero.
// Uso (a partir de caayu-portifolio/): node github-pages/docs/evidence/hero-reimagined/tools/capture.mjs [after] [poses] [motion] [compare] [fallback]
// Requer um servidor estático na raiz do repositório (porta 4311) e o Playwright de .audit-tools.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(path.resolve('.audit-tools/package.json'));
const playwright = await import(pathToFileURL(require.resolve('playwright')).href);
const chromium = playwright.chromium ?? playwright.default.chromium;
const BASE = process.env.BASE || 'http://127.0.0.1:4311';
const OUT = 'github-pages/docs/evidence/hero-reimagined';
const groups = process.argv.slice(2).length ? process.argv.slice(2) : ['after', 'poses', 'motion', 'compare', 'fallback'];
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const log = [];

async function open(url, { w = 1440, h = 900, dpr = 1, reduced = false, js = true } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 500, hasTouch: w < 500, reducedMotion: reduced ? 'reduce' : 'no-preference', javaScriptEnabled: js });
  const page = await context.newPage();
  page.on('pageerror', (e) => log.push(`${url}: ${e.message}`));
  await page.goto(BASE + url, { waitUntil: 'load' });
  if (js) await page.evaluate(() => document.fonts.ready);
  return { context, page };
}
async function shot(file, url, o = {}) {
  const { context, page } = await open(url, o);
  await page.waitForTimeout(o.wait ?? 4200);
  for (const js of o.evals || []) await page.evaluate(js);
  if (o.after) await page.waitForTimeout(o.after);
  await fs.mkdir(path.dirname(`${OUT}/${file}`), { recursive: true });
  if (o.selector) await page.locator(o.selector).first().screenshot({ path: `${OUT}/${file}` });
  else await page.screenshot({ path: `${OUT}/${file}`, clip: o.clip });
  await context.close();
  console.log('  ', file);
}
// Sequência em tempo real numa única sessão + folha de contato.
async function sequence(name, url, { w = 1440, h = 900, dpr = 1, times, clip, evals = [], start = 0, cols = 4, tile = 470, caption = (t) => `t = ${(t / 1000).toFixed(2)} s` }) {
  const { context, page } = await open(url, { w, h, dpr });
  if (start) await page.waitForTimeout(start);
  for (const js of evals) await page.evaluate(js);
  const t0 = Date.now(), frames = [];
  for (const due of times) {
    const wait = due - (Date.now() - t0); if (wait > 0) await page.waitForTimeout(wait);
    const at = Date.now() - t0;
    frames.push({ at, data: (await page.screenshot({ clip })).toString('base64') });
  }
  await context.close();
  await sheet(`motion/${name}.png`, frames.map((f, i) => ({ data: f.data, label: `${String(i + 1).padStart(2, '0')} · ${caption(f.at)}` })), { cols, tile, aspect: (clip ? clip.height / clip.width : h / w) });
}
// Monta uma folha (grade de imagens legendadas) com o próprio navegador.
async function sheet(file, items, { cols = 2, tile = 700, aspect = 0.625, crop } = {}) {
  const page = await browser.newPage({ viewport: { width: cols * tile + (cols + 1) * 10, height: 200 }, deviceScaleFactor: 1 });
  const cell = (it) => `<figure style="margin:0"><div style="width:${tile}px;height:${Math.round(tile * aspect)}px;overflow:hidden;position:relative;background:#10110f;outline:1px solid #2b2c26">` +
    `<img src="data:image/png;base64,${it.data}" style="${it.crop ? `position:absolute;left:${-it.crop.x * it.crop.k}px;top:${-it.crop.y * it.crop.k}px;width:${it.crop.w * it.crop.k}px;image-rendering:${it.crop.pixelated ? 'pixelated' : 'auto'}` : 'width:100%;height:100%;object-fit:contain'}"></div>` +
    `<figcaption style="padding:6px 0 4px">${it.label}</figcaption></figure>`;
  await page.setContent(`<body style="margin:0;background:#10110f;color:#c2c2b7;font:500 12px/1.4 ui-monospace,Consolas,monospace"><div style="display:grid;grid-template-columns:repeat(${cols},${tile}px);gap:10px;padding:10px">${items.map(cell).join('')}</div></body>`);
  await page.waitForTimeout(300);
  await fs.mkdir(path.dirname(`${OUT}/${file}`), { recursive: true });
  await page.screenshot({ path: `${OUT}/${file}`, fullPage: true });
  await page.close();
  console.log('  ', file);
}
const b64 = (file) => readFileSync(`${OUT}/${file}`).toString('base64');

if (groups.includes('after')) {
  console.log('after/');
  const views = [['1920x1080@1x', 1920, 1080, 1], ['1440x900@1x', 1440, 900, 1], ['1440x900@2x', 1440, 900, 2], ['2560x1440@1.5x', 1707, 960, 1.5], ['3840x2160@1x', 3840, 2160, 1], ['3840x2160@2x', 1920, 1080, 2], ['768x1024@2x', 768, 1024, 2], ['390x844@3x', 390, 844, 3], ['320x568@2x', 320, 568, 2]];
  for (const [lang, url] of [['pt', '/index.html'], ['en', '/en/index.html']]) for (const [name, w, h, dpr] of views) {
    if (lang === 'en' && !['1920x1080@1x', '1440x900@1x', '768x1024@2x', '390x844@3x', '320x568@2x'].includes(name)) continue;
    await shot(`after/${lang}-${name}.png`, url, { w, h, dpr });
  }
  for (const [lang, url] of [['pt', '/index.html'], ['en', '/en/index.html']]) for (const [name, w, h, dpr] of [['390x844@3x', 390, 844, 3], ['768x1024@2x', 768, 1024, 2], ['320x568@2x', 320, 568, 2]]) await shot(`after/${lang}-${name}-hero-inteiro.png`, url, { w, h, dpr, selector: '.stage' });
}

if (groups.includes('poses')) {
  console.log('poses/');
  // Movimento reduzido = relógio parado em zero: poses determinísticas; as molas assentam sob demanda.
  const base = { w: 1440, h: 900, dpr: 2, reduced: true, wait: 1200, after: 1900, clip: { x: 610, y: 76, width: 830, height: 824 } };
  const pose = (name, evals) => shot(`poses/${name}.png`, '/index.html?hero=stats', { ...base, evals });
  await pose('01-explodido', []);
  await pose('02-montado', ["__hero.toggle('explode')"]);
  await pose('03-malha', ["__hero.toggle('wire')"]);
  await pose('04-malha-montado', ["__hero.toggle('wire')", "__hero.toggle('explode')"]);
  for (const [l, n] of ['interface', 'servicos', 'dados', 'computacao'].entries()) await pose(`05-foco-${l + 1}-${n}`, [`__hero.lock(${l})`]);
  await pose('06-orbita-esquerda', ["__hero.core.target.yaw = 1.15; __hero.core.target.pitch = 0.2; __hero.request()"]);
  await pose('07-orbita-direita-baixa', ["__hero.core.target.yaw = -1.3; __hero.core.target.pitch = -0.25; __hero.request()"]);
  await pose('08-vista-de-cima-montado', ["__hero.toggle('explode'); __hero.core.target.yaw = 0.4; __hero.core.target.pitch = 0.5; __hero.request()"]);
  await shot('poses/09-mobile-montado-390@3x.png', '/index.html?hero=stats', { w: 390, h: 844, dpr: 3, reduced: true, wait: 1200, after: 1900, evals: ["__hero.toggle('explode')"], selector: '.core' });
  await shot('poses/10-mobile-malha-390@3x.png', '/index.html?hero=stats', { w: 390, h: 844, dpr: 3, reduced: true, wait: 1200, after: 1900, evals: ["__hero.toggle('wire')"], selector: '.core' });
  const names = (await fs.readdir(`${OUT}/poses`)).filter((f) => /^0[1-8]/.test(f)).sort();
  await sheet('poses/00-folha-de-poses.png', names.map((f) => ({ data: b64(`poses/${f}`), label: f.replace('.png', '') })), { cols: 4, tile: 470, aspect: 824 / 830 });
}

if (groups.includes('motion')) {
  console.log('motion/');
  await sequence('01-entrada-1440', '/index.html', { times: [120, 320, 520, 720, 920, 1150, 1400, 1650, 1900, 2150, 2450, 3000], cols: 4, tile: 470 });
  await sequence('02-ciclo-de-requisicao-1440', '/index.html', { start: 2500, times: Array.from({ length: 12 }, (_, i) => i * 960), clip: { x: 610, y: 76, width: 830, height: 824 }, cols: 4, tile: 470, caption: (t) => `ciclo ${(((t + 2500 - 2250) / 1000) % 11.5).toFixed(1)} s` });
  await sequence('03-montar-1440', '/index.html?hero=stats', { start: 3200, evals: ["__hero.toggle('motion')", "__hero.toggle('explode')"], times: [0, 90, 180, 270, 380, 520, 700, 1000], clip: { x: 610, y: 76, width: 830, height: 824 }, cols: 4, tile: 470 });
  await sequence('04-superficie-para-malha-1440', '/index.html?hero=stats', { start: 3200, evals: ["__hero.toggle('motion')", "__hero.toggle('wire')"], times: [0, 120, 240, 360, 500, 660, 860, 1300], clip: { x: 610, y: 76, width: 830, height: 824 }, cols: 4, tile: 470 });
  await sequence('05-entrada-390', '/index.html', { w: 390, h: 844, dpr: 2, times: [150, 450, 750, 1050, 1400, 1800, 2200, 3000], cols: 8, tile: 235 });
}

if (groups.includes('fallback')) {
  console.log('fallback/');
  await shot('fallback/sem-javascript-1440@1x.png', '/index.html', { js: false, wait: 1800 });
  await shot('fallback/sem-javascript-390@3x.png', '/en/index.html', { w: 390, h: 844, dpr: 3, js: false, wait: 1800 });
  await shot('fallback/sem-webgl2-1440@2x.png', '/en/index.html?hero=nogl', { dpr: 2, wait: 2600 });
  await shot('fallback/movimento-reduzido-1440@1x.png', '/index.html', { reduced: true, wait: 1500 });
  await shot('fallback/movimento-reduzido-390@3x.png', '/index.html', { w: 390, h: 844, dpr: 3, reduced: true, wait: 1500 });
}

if (groups.includes('compare')) {
  console.log('compare/');
  const pair = (file, before, after, opts) => sheet(`compare/${file}`, [{ data: b64(before), label: `ANTES — cde0d54 · ${opts.note}`, crop: opts.crop?.[0] }, { data: b64(after), label: `DEPOIS — etapa 11.1 · ${opts.note}`, crop: opts.crop?.[1] }], opts);
  await pair('antes-depois-1440x900@1x.png', 'before/before-1440x900@1x.png', 'after/pt-1440x900@1x.png', { cols: 2, tile: 960, aspect: 0.625, note: '1440×900 @1x' });
  await pair('antes-depois-390x844@3x.png', 'before/before-390x844@3x.png', 'after/pt-390x844@3x.png', { cols: 2, tile: 468, aspect: 844 / 390, note: '390×844 @3x' });
  // Recortes de nitidez: 240×240 px CSS de cada versão, ampliados sem interpolação (cada pixel do dispositivo vira um bloco).
  const zoom = (k, x, y) => ({ x, y, w: 0, k, pixelated: true });
  const crops = [['1440x900@1x', 1, 3, [900, 250], [800, 190]], ['1440x900@2x', 2, 1.5, [900, 250], [800, 190]]];
  for (const [name, dpr, k, b, a] of crops) {
    const size = 240, full = 1440 * dpr;
    await sheet(`compare/nitidez-${name}.png`, [
      { data: b64(`before/before-${name}.png`), label: `ANTES · ${name} · ${size}×${size} px CSS ampliados ${k * dpr}×`, crop: { x: b[0] * dpr, y: b[1] * dpr, w: full, k, pixelated: true } },
      { data: b64(`after/pt-${name}.png`), label: `DEPOIS · ${name} · ${size}×${size} px CSS ampliados ${k * dpr}×`, crop: { x: a[0] * dpr, y: a[1] * dpr, w: full, k, pixelated: true } },
    ], { cols: 2, tile: size * dpr * k, aspect: 1 });
  }
}
await browser.close();
if (log.length) console.log('ERROS:\n' + log.join('\n'));
