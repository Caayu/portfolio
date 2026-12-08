// Etapa 11.1 — Lighthouse antes/depois, mesmo método das etapas aprovadas:
// servidor local com gzip e 100 ms de atraso por resposta, 3 execuções por perfil, mediana.
// Uso (a partir de caayu-portifolio/):
//   node github-pages/docs/evidence/hero-reimagined/tools/lighthouse.mjs <dirBase> [gpu|still] [after]
// "after" mede só as páginas atuais e reaproveita as medições "before" já gravadas em summary.json.
// <dirBase> é uma exportação do commit de referência (git archive cde0d54).
// Sem "gpu" o Chrome roda com --disable-gpu, como nas etapas anteriores: o WebGL por software é
// recusado pelo hero e a página mede o caminho da imagem estática. Com "gpu" mede o caminho WebGL2.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const [,, baseDir, mode, only] = process.argv, gpu = mode === 'gpu', afterOnly = only === 'after';
const root = 'github-pages', out = `${root}/docs/evidence/hero-reimagined/metrics/lighthouse-${gpu ? 'webgl' : 'still'}`;
const require = createRequire(path.resolve('.audit-tools/package.json'));
const lighthouse = (await import(pathToFileURL(require.resolve('lighthouse')).href)).default;
const chromeLauncher = await import(pathToFileURL(require.resolve('chrome-launcher')).href);
const desktopConfig = (await import(pathToFileURL(require.resolve('lighthouse/core/config/desktop-config.js')).href)).default;
const servers = [[baseDir, 5490], [root, 5491]].map(([dir, port]) => spawn(process.execPath, [`${root}/docs/evidence/etapa-09/tools/serve.mjs`, dir, String(port), '100'], { stdio: 'ignore', windowsHide: true }));
process.on('exit', () => servers.forEach((s) => s.kill()));
await new Promise((r) => setTimeout(r, 800));
const targets = [...(gpu || afterOnly ? [] : [['before-pt', 'http://localhost:5490/portfolio/'], ['before-en', 'http://localhost:5490/portfolio/en/']]), ['after-pt', 'http://localhost:5491/portfolio/'], ['after-en', 'http://localhost:5491/portfolio/en/']];
const RUNS = +(process.env.RUNS || 3);
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
await fs.mkdir(out, { recursive: true });
const summary = { date: new Date().toISOString(), os: `${os.type()} ${os.release()} ${os.arch()}`, node: process.version, chromeFlags: gpu ? '--headless --enable-gpu --ignore-gpu-blocklist' : '--headless --disable-gpu', runsPerProfile: RUNS, results: [] };
for (const [label, url] of targets) for (const profile of ['mobile', 'desktop']) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const chrome = await chromeLauncher.launch({ chromePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', chromeFlags: ['--headless', '--no-first-run', ...(gpu ? ['--enable-gpu', '--ignore-gpu-blocklist'] : ['--disable-gpu'])] });
    try {
      const config = profile === 'desktop' ? desktopConfig : { extends: 'lighthouse:default', settings: {} };
      const r = await lighthouse(url, { port: chrome.port, output: ['json'], logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }, config);
      const l = r.lhr, a = l.audits;
      const run = { i, scores: Object.fromEntries(Object.entries(l.categories).map(([k, v]) => [k, Math.round(v.score * 100)])),
        cls: a['cumulative-layout-shift'].numericValue, lcp: a['largest-contentful-paint'].numericValue, fcp: a['first-contentful-paint'].numericValue, tbt: a['total-blocking-time'].numericValue,
        speedIndex: a['speed-index'].numericValue, bytes: a['total-byte-weight'].numericValue, requests: a['network-requests']?.details?.items?.length,
        lcpElement: a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.selector ?? a['lcp-breakdown-insight']?.details?.items?.find?.((x) => x.type === 'node')?.selector ?? null,
        shifts: (a['layout-shifts']?.details?.items || []).map((x) => ({ score: +x.score.toFixed(6), node: x.node?.selector })),
        failedAudits: Object.values(a).filter((x) => x.score !== null && x.score < 0.9 && ['binary', 'numeric', 'metricSavings'].includes(x.scoreDisplayMode) && !['performance'].includes(x.id)).map((x) => x.id).filter((id) => Object.values(l.categories).some((c) => c.id !== 'performance' && c.auditRefs.some((ref) => ref.id === id && ref.weight > 0))),
        warnings: l.runWarnings };
      runs.push(run);
      if (i === 0) await fs.writeFile(path.join(out, `lh-${label}-${profile}.json`), r.report[0]);
      console.log(label, profile, i + 1, 'perf', run.scores.performance, 'a11y', run.scores.accessibility, 'LCP', run.lcp.toFixed(0), 'CLS', run.cls.toFixed(4), 'TBT', run.tbt.toFixed(0), 'bytes', run.bytes, run.lcpElement || '');
    } finally { await chrome.kill(); }
  }
  const m = (k) => med(runs.map((r) => r[k]));
  summary.results.push({ label, url, profile, median: { performance: med(runs.map((r) => r.scores.performance)), accessibility: med(runs.map((r) => r.scores.accessibility)), bestPractices: med(runs.map((r) => r.scores['best-practices'])), seo: med(runs.map((r) => r.scores.seo)), lcp: m('lcp'), fcp: m('fcp'), cls: m('cls'), tbt: m('tbt'), speedIndex: m('speedIndex'), bytes: m('bytes'), requests: m('requests') }, runs });
}
if (afterOnly) { // reaproveita as medições "before" já gravadas (a base não muda entre iterações)
  const previous = JSON.parse(await fs.readFile(path.join(out, 'summary.json'), 'utf8'));
  summary.results.unshift(...previous.results.filter((r) => r.label.startsWith('before-')));
  summary.beforeMeasuredAt = previous.beforeMeasuredAt || previous.date;
}
await fs.writeFile(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
for (const r of summary.results) console.log(r.label.padEnd(10), r.profile.padEnd(8), JSON.stringify(r.median));
servers.forEach((s) => s.kill());
process.exit(0);
