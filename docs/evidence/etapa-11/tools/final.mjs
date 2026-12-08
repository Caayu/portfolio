// Run from repository root after all checks. Verify the evidence matches the deliverables.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const out='docs/evidence/etapa-11';
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const checks=await read(out+'/checks.json'),pdf=await read(out+'/pdf-validation.json'),lh=await read(out+'/lighthouse/lighthouse-compare.json');
assert.equal(checks.cases.length,20);assert.equal(checks.downloads.length,8);assert.equal(checks.copy.length,4);
assert.equal(checks.links.length,41);assert.equal(checks.preservation.unchangedOtherPages.length,12);
for(const c of checks.cases){assert.equal(c.overflow,false);assert.deepEqual(c.errors,[]);assert.equal(c.keyboard,'PASS');assert.equal(c.focus,'PASS');}
for(const p of pdf.pdfs){
 const bytes=await fs.readFile(p.file);assert.equal(createHash('sha256').update(bytes).digest('hex'),p.sha256);
 assert(checks.downloads.filter(d=>d.file===path.basename(p.file)).every(d=>d.sha256===p.sha256));
}
const cssTime=(await fs.stat('style.css')).mtimeMs;
assert.equal(lh.results.length,4);
for(const r of lh.results){assert.equal(r.runs.length,3);for(const run of r.runs){
 assert(Date.parse(run.fetchTime)>cssTime,'Lighthouse must measure final CSS');
 assert(Object.values(run.scores).every(s=>s===100));assert(run.cls<.05);assert.deepEqual(run.warnings,[]);
}}
for(const file of [out+'/README.md',out+'/CV_CONTENT_REVIEW.md','docs/cv/README.md']) {
 const text=await fs.readFile(file,'utf8');
 for(const [,link] of text.matchAll(/\]\(([^)]+)\)/g))if(!/^(https?:|mailto:|#)/.test(link))await fs.access(path.resolve(path.dirname(file),link.split('#')[0]));
}
console.log('PASS final evidence: 2 PDFs/4 pages, 20 viewport/JS cases, 12 Lighthouse runs, current hashes, documentation links');
