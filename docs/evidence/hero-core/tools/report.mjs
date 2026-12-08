import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='github-pages/docs/evidence/hero-core';
const lh=JSON.parse(await fs.readFile(out+'/lighthouse/lighthouse-compare.json','utf8'));
const checks=JSON.parse(await fs.readFile(out+'/checks.json','utf8'));
const benchmark=JSON.parse(await fs.readFile(out+'/renderer-performance.json','utf8'));
assert.equal(lh.results.length,8);assert.equal(lh.runsPerProfile,3);assert.equal(checks.cases.length,20);assert.equal(checks.preservation.length,50);
const rows=[];
for(const lang of ['pt','en'])for(const mode of ['mobile','desktop']) {
 const before=lh.results.find(r=>r.label===`before-${lang}`&&r.mode===mode),after=lh.results.find(r=>r.label===`after-${lang}`&&r.mode===mode);
 assert(after.runs.every(r=>Object.values(r.scores).every(s=>s>=99)));
 rows.push({language:lang,profile:mode,before:before.median,after:after.median,deltaBytes:after.median.bytes-before.median.bytes,deltaLcpMs:after.median.lcp-before.median.lcp});
}
const runs=lh.results.flatMap(r=>r.runs),current=lh.results.filter(r=>r.label.startsWith('after-')).flatMap(r=>r.runs);
assert(runs.every(r=>r.warnings.length===0));assert(current.every(r=>r.cls<.03));
const report={date:lh.date,baseline:checks.baseline,lighthouse:{runs:runs.length,currentCategoryMinimums:Object.fromEntries(['performance','accessibility','best-practices','seo'].map(k=>[k,Math.min(...current.map(r=>r.scores[k]))])),currentMaxCls:Math.max(...current.map(r=>r.cls)),warnings:runs.flatMap(r=>r.warnings),comparisons:rows},
 validation:{viewportCases:checks.cases.length,sectionComparisons:checks.preservation.length,exactPixelComparisons:checks.preservation.filter(r=>r.changedFraction===0).length,maxMeanChannelError:Math.max(...checks.preservation.map(r=>r.meanChannelError)),mathTests:12,lab:checks.lab},renderer:benchmark.rows};
await fs.writeFile(out+'/metrics.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
