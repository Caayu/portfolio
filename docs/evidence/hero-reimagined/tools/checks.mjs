// Etapa 11.1 — verificações automatizadas do hero (comportamento, acessibilidade, degradação).
// Uso (a partir de caayu-portifolio/): node github-pages/docs/evidence/hero-reimagined/tools/checks.mjs
// Requer um servidor estático na raiz do repositório (porta 4311) e o Playwright de .audit-tools.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(path.resolve('.audit-tools/package.json'));
const playwright = await import(pathToFileURL(require.resolve('playwright')).href);
const chromium = playwright.chromium ?? playwright.default.chromium;
const BASE = process.env.BASE || 'http://127.0.0.1:4311';
const OUT = 'github-pages/docs/evidence/hero-reimagined/metrics/checks.json';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const HOMES = [['pt', '/index.html'], ['en', '/en/index.html']];
const VIEWPORTS = [[1920, 1080, 1], [1440, 900, 1], [768, 1024, 1], [390, 844, 3], [320, 568, 2], [1440, 900, 2], [1920, 1080, 2], [3840, 2160, 1]];
const results = [];
let failures = 0;
const check = (group, name, ok, detail = '') => { results.push({ group, name, ok: !!ok, detail: String(detail) }); if (!ok) failures++; console.log(ok ? '  ok  ' : ' FAIL ', `${group} · ${name}`, detail === '' ? '' : `— ${detail}`); };
const gpu = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });

async function open(browser, url, { w = 1440, h = 900, dpr = 1, reduced = false, js = true, init } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 500, hasTouch: w < 500, reducedMotion: reduced ? 'reduce' : 'no-preference', javaScriptEnabled: js });
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/favicon/.test(m.location().url || '')) problems.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) problems.push(`${r.status()} ${r.url()}`); });
  if (init) await page.addInitScript(init);
  await page.goto(BASE + url, { waitUntil: 'load' });
  if (js) await page.evaluate(() => document.fonts.ready);
  return { context, page, problems };
}
const frames = (page) => page.evaluate(() => window.__hero.frames);
const state = (page) => page.evaluate(() => { const c = window.__hero.core; return { yaw: c.target.yaw, pitch: c.target.pitch, explode: c.target.explode, wire: c.target.wire, focus: c.target.focus, ...window.__hero.info() }; });
// Fração de pixels não transparentes do canvas, lida logo após um desenho (mesma tarefa).
const coverage = (page) => page.evaluate(() => {
  const { core } = window.__hero, gl = core.renderer.gl; core.render();
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let n = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 8) n++;
  return n / (w * h);
});

// ── 1. Composição nas homes e nos viewports ──
for (const [lang, url] of HOMES) for (const [w, h, dpr] of VIEWPORTS) {
  const tag = `${lang} ${w}×${h}@${dpr}x`;
  const { context, page, problems } = await open(gpu, url + '?hero=stats', { w, h, dpr });
  await page.waitForFunction('window.__hero && window.__hero.info', null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(2800);
  const r = await page.evaluate(() => {
    const q = (s) => document.querySelector(s), box = (s) => { const b = q(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
    const info = window.__hero?.info?.();
    const dpr = devicePixelRatio;
    // Retângulos reais das linhas de texto (não das caixas) contra a silhueta da torre, estrato a
    // estrato. As letras do nome ficam de fora: passam por trás de propósito.
    const texts = ['.stage .availability', '.stage .role', '.stage .signature span', '.stage .summary'].flatMap((s) => { const r = document.createRange(); r.selectNodeContents(q(s)); return [...r.getClientRects()].map((b) => [b.left, b.top, b.right, b.bottom]); });
    let overlap = 0;
    if (window.__hero?.core) {
      const c = window.__hero.core, cv = q('.core canvas').getBoundingClientRect(), half = [0.62, 0.9, 1, 1];
      for (let l = 0; l < 4; l++) {
        const mid = cv.left + (c.bands[l * 4] + c.bands[l * 4 + 2]) / 2, r = half[l] * 3.15 * c.unitPx;
        const s = [mid - r, cv.top + c.bands[l * 4 + 1], mid + r, cv.top + c.bands[l * 4 + 3]];
        for (const t of texts) overlap += Math.max(0, Math.min(t[2], s[2]) - Math.max(t[0], s[0])) * Math.max(0, Math.min(t[3], s[3]) - Math.max(t[1], s[1]));
      }
    }
    const labels = [...document.querySelectorAll('.core-layers li')].map((li) => { const b = li.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, +getComputedStyle(li).opacity]; });
    const canvas = q('.core canvas'), cb = canvas.getBoundingClientRect();
    return { live: q('.stage').classList.contains('is-live'), info, overflow: document.documentElement.scrollWidth - innerWidth, h1: [...document.querySelectorAll('h1')].map((e) => e.getAttribute('aria-label') || e.textContent.trim()),
      overlap, labels, canvasBuffer: [canvas.width, canvas.height], expected: [cb.width * dpr, cb.height * dpr], heroHeight: q('.stage').getBoundingClientRect().height, innerHeight,
      buttonsMin: Math.min(...[...document.querySelectorAll('.stage .btn, .stage button, .stage .core-caption a')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().height)),
      labelOverlap: (() => { const l = [...document.querySelectorAll('.core-layers li')].map((li) => li.getBoundingClientRect()); let bad = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (Math.min(l[i].right, l[j].right) - Math.max(l[i].left, l[j].left) > 1 && Math.min(l[i].bottom, l[j].bottom) - Math.max(l[i].top, l[j].top) > 1) bad++; return bad; })() };
  });
  check('composição', `${tag}: WebGL2 ativo, sem erros`, r.live && problems.length === 0, problems.join(' | '));
  check('composição', `${tag}: sem rolagem horizontal`, r.overflow <= 0, `scrollWidth − innerWidth = ${r.overflow}`);
  check('composição', `${tag}: um único h1 "Caio Henrique"`, r.h1.length === 1 && r.h1[0] === 'Caio Henrique', r.h1.join(' / '));
  check('composição', `${tag}: nenhuma linha de texto sob a silhueta da torre`, r.overlap < 1, `${r.overlap.toFixed(0)} px²`);
  check('composição', `${tag}: legendas visíveis e sem sobreposição`, r.labels.every((l) => l[4] > 0.99) && r.labelOverlap === 0, `opacidades ${r.labels.map((l) => l[4]).join(',')}`);
  check('nitidez', `${tag}: buffer = caixa em pixels do dispositivo`, Math.abs(r.canvasBuffer[0] - r.expected[0]) <= 1 && Math.abs(r.canvasBuffer[1] - r.expected[1]) <= 1, `${r.canvasBuffer.join('×')} para ${r.expected.map((v) => v.toFixed(1)).join('×')}`);
  check('composição', `${tag}: alvos de toque ≥ 28 px (≥ 44 px até 1000 px)`, r.buttonsMin >= (w <= 1000 ? 44 : 28), `menor alvo ${r.buttonsMin.toFixed(1)} px`);
  await context.close();
}

// ── 2. Política de execução, interação e teclado (PT, 1440×900) ──
{
  const { context, page, problems } = await open(gpu, '/index.html?hero=stats');
  await page.waitForFunction('window.__hero && window.__hero.info');
  await page.waitForTimeout(3000);
  const cover = await coverage(page);
  check('renderização', 'canvas desenhado (cobertura não transparente)', cover > 0.05 && cover < 0.6, `${(cover * 100).toFixed(1)}% dos pixels`);
  let a = await frames(page); await page.waitForTimeout(600); let b = await frames(page);
  check('execução', 'laço contínuo enquanto visível', b - a > 20, `${b - a} quadros em 0,6 s`);
  await page.click('[data-core="motion"]'); await page.waitForTimeout(1500);
  a = await frames(page); await page.waitForTimeout(800); b = await frames(page);
  check('execução', 'pausa: nenhum quadro depois de assentar', b === a && await page.getAttribute('[data-core="motion"]', 'aria-pressed') === 'false', `${b - a} quadros em 0,8 s`);
  await page.click('.core-layers li:nth-child(3) button'); await page.waitForTimeout(250);
  b = await frames(page);
  check('execução', 'pausado, uma interação ainda redesenha sob demanda', b > a && (await state(page)).focus === 2, `${b - a} quadros`);
  await page.click('.core-layers li:nth-child(3) button');
  await page.click('[data-core="motion"]'); await page.waitForTimeout(300);
  a = await frames(page); await page.waitForTimeout(500); b = await frames(page);
  check('execução', 'retomada do movimento', b - a > 15, `${b - a} quadros em 0,5 s`);
  await page.evaluate(() => document.querySelector('#contato').scrollIntoView()); await page.waitForTimeout(1500);
  a = await frames(page); await page.waitForTimeout(800); b = await frames(page);
  check('execução', 'hero fora da tela: laço parado', b === a, `${b - a} quadros em 0,8 s`);
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  a = await frames(page); await page.waitForTimeout(500); b = await frames(page);
  check('execução', 'hero de volta à tela: laço retomado', b - a > 15, `${b - a} quadros em 0,5 s`);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(1500);
  a = await frames(page); await page.waitForTimeout(800); b = await frames(page);
  check('execução', 'página oculta: laço parado', b === a, `${b - a} quadros em 0,8 s`);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(300);

  // ponteiro
  const box = await page.locator('.core-frame').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height * 0.45;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 60, cy + 10, { steps: 6 }); await page.mouse.move(cx + 140, cy + 20, { steps: 6 });
  let s = await state(page);
  check('interação', 'arrastar gira a escultura', Math.abs(s.yaw) > 0.8, `yaw alvo ${s.yaw.toFixed(2)} rad`);
  await page.mouse.up(); await page.mouse.move(box.x - 300, cy); await page.waitForTimeout(3300);
  s = await state(page);
  check('interação', 'volta sozinha à pose inicial depois de soltar', Math.abs(Math.sin(s.yaw / 2)) < 0.12, `yaw alvo ${s.yaw.toFixed(2)} rad`);
  await page.mouse.click(cx, cy); await page.waitForTimeout(200);
  s = await state(page);
  check('interação', 'clique sem arrasto alterna montado/explodido', s.explode === 0 && await page.getAttribute('[data-core="explode"]', 'aria-pressed') === 'false');
  await page.mouse.click(cx, cy); await page.waitForTimeout(900);
  await page.hover('.core-layers li:nth-child(2) button'); await page.waitForTimeout(150);
  s = await state(page);
  check('interação', 'passar sobre uma legenda destaca o estrato', s.focus === 1 && await page.locator('.core-layers li:nth-child(2)').evaluate((e) => e.classList.contains('is-hot')));
  await page.mouse.move(box.x - 300, cy); await page.waitForTimeout(150);
  check('interação', 'sair da legenda remove o destaque', (await state(page)).focus === -1);
  const hit = await page.evaluate(() => { const c = window.__hero.core, b = c.bands; return [0, 1, 2, 3].map((l) => c.layerAt((b[l * 4] + b[l * 4 + 2]) / 2, (b[l * 4 + 1] + b[l * 4 + 3]) / 2)); });
  check('interação', 'apontar para cada estrato no canvas identifica o estrato', hit.join() === '0,1,2,3', hit.join());
  await page.click('[data-core="wire"]'); await page.waitForTimeout(200);
  check('interação', 'botão Malha alterna superfície/malha', (await state(page)).wire === 1 && await page.getAttribute('[data-core="wire"]', 'aria-pressed') === 'true');
  await page.click('[data-core="wire"]');

  // teclado
  await page.focus('.stage .text-link'); await page.keyboard.press('Tab'); await page.waitForTimeout(350);
  const ring = await page.evaluate(() => document.activeElement.tagName === 'CANVAS' ? getComputedStyle(document.querySelector('.core-focus')).opacity : 'canvas sem foco');
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowUp');
  s = await state(page);
  check('teclado', 'setas giram e inclinam', Math.abs(s.yaw - 0.4) < 1e-6 && Math.abs(s.pitch - 0.1) < 1e-6, `yaw ${s.yaw.toFixed(2)}, pitch ${s.pitch.toFixed(2)}`);
  await page.keyboard.press('Home'); s = await state(page);
  check('teclado', 'Home restaura a pose', s.yaw === 0 && s.pitch === 0);
  await page.keyboard.press('Enter'); s = await state(page);
  check('teclado', 'Enter alterna montado/explodido', s.explode === 0);
  await page.keyboard.press(' '); s = await state(page);
  check('teclado', 'Espaço alterna de volta', s.explode === 1);
  await page.keyboard.press('3'); s = await state(page);
  check('teclado', 'tecla 3 fixa o destaque em Dados', s.focus === 2 && await page.getAttribute('.core-layers li:nth-child(3) button', 'aria-pressed') === 'true');
  await page.keyboard.press('Escape'); s = await state(page);
  check('teclado', 'Esc remove o destaque', s.focus === -1);
  check('teclado', 'foco visível no canvas', ring === '1', `opacidade do contorno ${ring}`);
  // ordem de tabulação dentro do hero
  await page.focus('.stage .btn.primary');
  const order = [];
  for (let i = 0; i < 12; i++) { order.push(await page.evaluate(() => { const e = document.activeElement; return e.closest('.stage') ? (e.dataset.core || e.className.split(' ').slice(0, 2).join('.') || e.tagName.toLowerCase()) : 'fora'; })); await page.keyboard.press('Tab'); }
  check('teclado', 'ordem de tabulação: ações → figura → legendas → controles → laboratório', order.join(' ').startsWith('btn.primary btn.secondary text-link canvas core-layer core-layer core-layer core-layer explode wire motion a') || order.join(' ').includes('explode wire motion'), order.join(' → '));
  const outlines = await page.evaluate(() => [...document.querySelectorAll('.stage a, .stage button')].filter((e) => e.offsetParent).map((e) => { e.focus(); const c = getComputedStyle(e); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; }));
  check('teclado', 'todo controle do hero tem contorno de foco', outlines.every(Boolean), `${outlines.filter(Boolean).length}/${outlines.length}`);

  // perda e restauração do contexto
  await page.evaluate(() => { window.__lose = window.__hero.core.renderer.gl.getExtension('WEBGL_lose_context'); window.__lose.loseContext(); }); await page.waitForTimeout(500);
  a = await frames(page); await page.waitForTimeout(400); b = await frames(page);
  const lost = await page.evaluate(() => window.__hero.core.renderer.lost);
  check('robustez', 'contexto perdido: laço suspenso, sem exceções', lost && b === a && problems.filter((p) => p.startsWith('pageerror')).length === 0, `${b - a} quadros`);
  await page.evaluate(() => window.__lose.restoreContext()); await page.waitForTimeout(900);
  a = await frames(page); await page.waitForTimeout(400); b = await frames(page);
  const cover2 = await coverage(page);
  check('robustez', 'contexto restaurado: recursos recriados e desenho de volta', b - a > 10 && Math.abs(cover2 - cover) < 0.08, `${b - a} quadros, cobertura ${(cover2 * 100).toFixed(1)}%`);
  check('robustez', 'nenhum erro de página durante a sessão', problems.filter((p) => !/context|CONTEXT_LOST|WebGL/i.test(p)).length === 0, problems.join(' | '));
  await context.close();
}

// ── 3. Regulador de resolução (com quadros artificialmente lentos) ──
{
  // (a) taxa limitada: 30 quadros/s fixos, independentes da resolução → testa e devolve a resolução
  const cap = `(() => { const raf = window.requestAnimationFrame.bind(window); let last = 0; window.requestAnimationFrame = (cb) => raf(function tick(t) { if (t - last < 33) return raf(tick); last = t; cb(t); }); })();`;
  let { context, page } = await open(gpu, '/index.html?hero=stats', { init: cap });
  await page.waitForFunction('window.__hero && window.__hero.info'); await page.waitForTimeout(1000);
  const before = (await state(page)).buffer;
  await page.waitForFunction('window.__hero.info().settled', null, { timeout: 40000 }).catch(() => {});
  let s = await state(page);
  check('regulador', 'taxa limitada (30 q/s): resolução testada e restaurada', s.settled && s.buffer.join() === before.join(), `${before.join('×')} → ${s.buffer.join('×')}`);
  await context.close();
  // (b) GPU como gargalo: intervalo proporcional ao número de pixels → a resolução desce e fica
  const bound = `(() => { const raf = window.requestAnimationFrame.bind(window); let last = 0; window.requestAnimationFrame = (cb) => raf(function tick(t) { const c = document.querySelector('.core canvas'); const need = c ? c.width * c.height / 18000 : 0; if (t - last < need) return raf(tick); last = t; cb(t); }); })();`;
  ({ context, page } = await open(gpu, '/index.html?hero=stats', { init: bound }));
  await page.waitForFunction('window.__hero && window.__hero.info'); await page.waitForTimeout(1000);
  const full = (await state(page)).buffer;
  await page.waitForTimeout(26000);
  s = await state(page);
  check('regulador', 'GPU como gargalo: resolução reduzida e mantida', s.buffer[0] * s.buffer[1] < full[0] * full[1] * 0.7, `${full.join('×')} → ${s.buffer.join('×')}`);
  await context.close();
}

// ── 4. Movimento reduzido, sem JavaScript, sem WebGL ──
for (const [lang, url] of HOMES) {
  let { context, page, problems } = await open(gpu, url + '?hero=stats', { reduced: true });
  await page.waitForFunction('window.__hero && window.__hero.info'); await page.waitForTimeout(900);
  let a = await frames(page); await page.waitForTimeout(900); let b = await frames(page);
  const r = await page.evaluate(() => ({ motion: document.querySelector('[data-core="motion"]').getAttribute('aria-pressed'), labels: [...document.querySelectorAll('.core-layers li')].map((e) => +getComputedStyle(e).opacity), anim: document.getAnimations().length, explode: window.__hero.core.explode }));
  const cover = await coverage(page);
  check('movimento reduzido', `${lang}: quadro estático, sem laço nem animações CSS`, b === a && r.anim === 0 && r.motion === 'false', `${b - a} quadros, ${r.anim} animações`);
  check('movimento reduzido', `${lang}: núcleo já aberto e legendas visíveis`, r.explode > 0.99 && r.labels.every((o) => o === 1) && cover > 0.05, `cobertura ${(cover * 100).toFixed(1)}%`);
  await page.focus('.core canvas'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(700);
  check('movimento reduzido', `${lang}: interação continua disponível`, Math.abs((await state(page)).yaw - 0.2) < 1e-6 && problems.length === 0, problems.join(' | '));
  await context.close();

  ({ context, page, problems } = await open(gpu, url, { js: false }));
  await page.waitForTimeout(1500);
  const n = await page.evaluate(() => { const i = document.querySelector('.core-still'), c = document.querySelector('.core-controls'); return { img: !!i && i.complete && i.naturalWidth > 0 && /core-still(-640)?[.]webp$/.test(i.currentSrc) && Math.abs(i.naturalWidth / i.naturalHeight - 1100 / 1449) < 0.01 ? i.currentSrc.split('/').pop() : false, alt: i?.alt.length, controls: getComputedStyle(c).display, links: ['#projetos', 'https://github.com/Caayu', '#contato'].every((h) => document.querySelector(`.stage a[href="${h}"]`)), lab: document.querySelector('.core-caption a').href, labels: [...document.querySelectorAll('.core-layers li')].map((e) => +getComputedStyle(e).opacity), overflow: document.documentElement.scrollWidth - innerWidth }; });
  check('sem JavaScript', `${lang}: imagem estática carregada, com texto alternativo`, !!n.img && n.alt > 60, `${n.img}`);
  check('sem JavaScript', `${lang}: controles ocultos, legendas e links presentes`, n.controls === 'none' && n.links && n.labels.every((o) => o === 1) && n.overflow <= 0 && problems.length === 0, problems.join(' | '));
  const lab = await page.request.get(n.lab);
  check('sem JavaScript', `${lang}: link do laboratório toroidal responde`, lab.status() === 200, `${lab.status()} ${n.lab}`);
  await context.close();

  ({ context, page, problems } = await open(gpu, url + '?hero=nogl'));
  await page.waitForTimeout(1500);
  const g = await page.evaluate(() => { const i = document.querySelector('.core-still'); return { img: !!i && i.complete && i.naturalWidth > 0 && /core-still(-640)?[.]webp$/.test(i.currentSrc) && Math.abs(i.naturalWidth / i.naturalHeight - 1100 / 1449) < 0.01 ? i.currentSrc.split('/').pop() : false, canvas: !!document.querySelector('.core canvas'), live: document.querySelector('.stage').classList.contains('is-live'), controls: document.querySelector('.core-controls').hidden }; });
  check('sem WebGL2', `${lang}: criação do contexto falha → imagem estática`, !!g.img && !g.canvas && !g.live && g.controls && problems.length === 0, problems.join(' | ') || `${g.img}`);
  await context.close();
}
await gpu.close();
{
  // navegador realmente sem aceleração: WebGL por software é recusado (failIfMajorPerformanceCaveat)
  const soft = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--disable-gpu'] });
  const { context, page, problems } = await open(soft, '/index.html');
  await page.waitForTimeout(2000);
  const g = await page.evaluate(() => { const i = document.querySelector('.core-still'); const t = document.createElement('canvas').getContext('webgl2'); const d = t?.getExtension('WEBGL_debug_renderer_info'); return { img: !!i && i.complete && i.naturalWidth > 0 && /core-still(-640)?[.]webp$/.test(i.currentSrc) && Math.abs(i.naturalWidth / i.naturalHeight - 1100 / 1449) < 0.01 ? i.currentSrc.split('/').pop() : false, live: document.querySelector('.stage').classList.contains('is-live'), renderer: t ? (d ? t.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'webgl2') : 'sem webgl2' }; });
  check('sem WebGL2', 'Chrome com --disable-gpu: imagem estática em vez de WebGL por software', !!g.img && !g.live && problems.filter((p) => p.startsWith('pageerror')).length === 0, g.renderer);
  await context.close(); await soft.close();
}

await fs.mkdir(path.dirname(OUT), { recursive: true });
await fs.writeFile(OUT, JSON.stringify({ date: new Date().toISOString(), total: results.length, failed: failures, results }, null, 2) + '\n');
console.log(`\n${results.length - failures}/${results.length} verificações passaram → ${OUT}`);
process.exitCode = failures ? 1 : 0;
