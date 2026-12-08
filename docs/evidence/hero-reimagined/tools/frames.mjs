// Etapa 11.1 — custo por quadro do hero em tempo real.
// Uso (a partir de caayu-portifolio/): node github-pages/docs/evidence/hero-reimagined/tools/frames.mjs [saida.json] [headed]
//   THROTTLE=6 … frames.mjs saida.json   → repete três configurações com a CPU desacelerada 6× (CDP), como
//   aproximação do custo de JavaScript num aparelho modesto; a GPU não é desacelerada.
// Requer um servidor estático na raiz do repositório (porta 4311) e o Playwright de .audit-tools.
// Mede, por configuração de janela: intervalo entre quadros (requestAnimationFrame), tempo de
// JavaScript por quadro (tick + render), tempo de GPU por quadro quando a extensão
// EXT_disjoint_timer_query_webgl2 existe, e a ocupação da thread principal (CDP Performance.getMetrics).
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const require = createRequire(path.resolve('.audit-tools/package.json'));
const playwright = await import(pathToFileURL(require.resolve('playwright')).href);
const chromium = playwright.chromium ?? playwright.default.chromium;
const out = process.argv[2] || 'github-pages/docs/evidence/hero-reimagined/metrics/frames.json';
const headed = process.argv.includes('headed');
const BASE = process.env.BASE || 'http://127.0.0.1:4311';
const SECONDS = +(process.env.DURATION || 12);          // um ciclo de requisição completo dura 11,5 s
const THROTTLE = +(process.env.THROTTLE || 1);
const CONFIGS = headed ? [['janela real 1440×900', 1440, 900, 1]] : [
  ['1440×900 @1x', 1440, 900, 1], ['1440×900 @2x (Retina)', 1440, 900, 2], ['1920×1080 @1x', 1920, 1080, 1],
  ['2560×1440 @1x', 2560, 1440, 1], ['2560×1440 @1.5x', 1707, 960, 1.5], ['3840×2160 @1x (4K)', 3840, 2160, 1],
  ['3840×2160 @2x (4K HiDPI)', 1920, 1080, 2], ['768×1024 @2x', 768, 1024, 2], ['390×844 @3x', 390, 844, 3], ['320×568 @2x', 320, 568, 2],
].filter(([label]) => THROTTLE === 1 || ['1440×900 @1x', '1440×900 @2x (Retina)', '390×844 @3x'].includes(label));
const q = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
const stat = (values) => { const s = values.filter((v) => v != null && Number.isFinite(v)).sort((a, b) => a - b); return s.length ? { n: s.length, p50: +q(s, 0.5).toFixed(3), p95: +q(s, 0.95).toFixed(3), p99: +q(s, 0.99).toFixed(3), max: +s[s.length - 1].toFixed(3), mean: +(s.reduce((a, b) => a + b, 0) / s.length).toFixed(3) } : null; };
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: !headed, args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(headed ? ['--window-size=1456,1040', '--window-position=40,20'] : [])] });
const rows = [];
let environment = null;
for (const [label, w, h, dpr] of CONFIGS) {
  const context = await browser.newContext(headed ? { viewport: null } : { viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 500, hasTouch: w < 500 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}/index.html?hero=stats`, { waitUntil: 'load' });
  await page.waitForFunction('window.__hero && window.__hero.info');
  await page.waitForTimeout(3200);                    // entrada concluída, ciclo em andamento
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  if (THROTTLE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  await page.evaluate(() => { const s = window.__hero; s.dt.length = s.cpu.length = s.gpu.length = 0; s.frames = 0; });
  const m0 = await metrics(), t0 = Date.now();
  await page.waitForTimeout(SECONDS * 1000);
  const m1 = await metrics(), wall = (Date.now() - t0) / 1000;
  const data = await page.evaluate(() => { const s = window.__hero; return { dt: s.dt.slice(1), cpu: s.cpu.slice(1), gpu: s.gpu.filter((v) => v != null && v >= 0), info: s.info(), viewport: [innerWidth, innerHeight, devicePixelRatio], refresh: null }; });
  environment ??= { ...data.info, os: `${os.type()} ${os.release()} ${os.arch()}`, cpu: os.cpus()[0].model.trim(), chrome: browser.version(), headless: !headed };
  const busy = (k) => +(((m1[k] - m0[k]) / wall) * 100).toFixed(2);
  rows.push({
    config: label, cpuThrottle: THROTTLE, viewport: data.viewport, canvasCss: data.info.css.map((v) => +v.toFixed(1)), buffer: data.info.buffer,
    megapixels: +((data.info.buffer[0] * data.info.buffer[1]) / 1e6).toFixed(2), bufferPerCssPixel: +data.info.scale.toFixed(3), budgetMP: +(data.info.budget / 1e6).toFixed(2), msaaSamples: data.info.samples,
    seconds: +wall.toFixed(2), frames: data.dt.length, framesPerSecond: +(data.dt.length / wall).toFixed(1),
    frameIntervalMs: stat(data.dt), scriptPerFrameMs: stat(data.cpu), gpuPerFrameMs: stat(data.gpu),
    over20ms: data.dt.filter((v) => v > 20).length, over33ms: data.dt.filter((v) => v > 33.4).length,
    mainThreadPercent: { task: busy('TaskDuration'), script: busy('ScriptDuration'), layout: busy('LayoutDuration'), style: busy('RecalcStyleDuration') },
    jsHeapMB: +(m1.JSHeapUsedSize / 1048576).toFixed(2), jsHeapDeltaMB: +((m1.JSHeapUsedSize - m0.JSHeapUsedSize) / 1048576).toFixed(3), errors,
  });
  const r = rows.at(-1);
  console.log(label.padEnd(26), `${r.buffer.join('×')} (${r.megapixels} MP, ×${r.bufferPerCssPixel})`.padEnd(30), 'dt', JSON.stringify(r.frameIntervalMs), 'js', r.scriptPerFrameMs?.p50, '/', r.scriptPerFrameMs?.p99, 'gpu', r.gpuPerFrameMs?.p50 ?? 'n/d', 'main', r.mainThreadPercent.task + '%');
  await context.close();
}
await browser.close();
await fs.mkdir(path.dirname(out), { recursive: true });
await fs.writeFile(out, JSON.stringify({ date: new Date().toISOString(), method: `${SECONDS} s de animação contínua por configuração, após a entrada; PT home; ${headed ? 'janela real com vsync do monitor' : 'Chrome headless com GPU real (fonte de quadros sintética, sem monitor)'}${THROTTLE > 1 ? `; CPU desacelerada ${THROTTLE}× via CDP` : ''}`, environment, rows }, null, 2) + '\n');
console.log('→', out);
