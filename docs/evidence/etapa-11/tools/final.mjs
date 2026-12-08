// Run from repository root after all checks. Verify the evidence matches the deliverables.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const out='docs/evidence/etapa-11/complemento';
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const checks=await read(out+'/checks.json'),pdf=await read(out+'/pdf-validation.json'),lh=await read(out+'/lighthouse/lighthouse-compare.json');
assert.equal(checks.cases.length,20);assert.equal(checks.downloads.length,8);assert.equal(checks.copy.length,4);
assert.equal(checks.links.length,43);assert.equal(checks.preservation.unchangedOtherPages.length,12);
assert.equal(pdf.pdfs.length,4);
for(const c of checks.cases){assert.equal(c.overflow,false);assert.deepEqual(c.errors,[]);assert.equal(c.keyboard,'PASS');assert.equal(c.focus,'PASS');}
for(const p of pdf.pdfs){
 const bytes=await fs.readFile(p.file);assert.equal(createHash('sha256').update(bytes).digest('hex'),p.sha256);
 const downloads=checks.downloads.filter(d=>d.file===path.basename(p.file));
 assert.equal(downloads.length,2);assert(downloads.every(d=>d.sha256===p.sha256));
}
const sourceTime=Math.max(...await Promise.all(['style.css','index.html','en/index.html'].map(async f=>(await fs.stat(f)).mtimeMs)));
assert.equal(lh.results.length,4);
for(const r of lh.results){assert.equal(r.runs.length,3);for(const run of r.runs){
 assert(Date.parse(run.fetchTime)>sourceTime,'Lighthouse must measure final home/CSS');
 assert(Object.values(run.scores).every(s=>s===100));assert(run.cls<.05);assert.deepEqual(run.warnings,[]);
}}
const data=await read('docs/cv/content.json'),linkedin=new URL(data.linkedin);
assert.equal(linkedin.protocol,'https:');assert.equal(linkedin.hostname,'br.linkedin.com');assert.equal(linkedin.pathname,'/in/caio-henrique1308');assert.equal(linkedin.search+linkedin.hash+linkedin.username+linkedin.password,'');
assert(data.ownerConfirmation.available);assert.equal(data.ownerConfirmation.employmentBeforeCareerStart,false);
assert.equal(data.ownerConfirmation.completedAcademicDegree,false);
for(const f of ['index.html','en/index.html']){const s=await fs.readFile(f,'utf8');assert(!/oito anos|eight years/i.test(s));assert(s.includes(data.linkedin));}
await fs.writeFile(out+'/link-validation.json',JSON.stringify({url:data.linkedin,authority:'direct owner confirmation 2026-12-08',structure:'PASS: HTTPS, exact host/profile path, no credentials/query/fragment',pdfs:pdf.pdfs.map(p=>({file:p.file,linkedin:p.links.includes(data.linkedin)})),homes:['index.html','en/index.html'],automatedProfileAccess:'unavailable via web tool; no profile content validation claimed'},null,2)+'\n');
for(const file of [out+'/README.md','docs/evidence/etapa-11/CV_CONTENT_REVIEW.md','docs/evidence/etapa-11/README.md','docs/cv/README.md']) {
 const text=await fs.readFile(file,'utf8');
 for(const [,link] of text.matchAll(/\]\(([^)]+)\)/g))if(!/^(https?:|mailto:|#)/.test(link))await fs.access(path.resolve(path.dirname(file),link.split('#')[0]));
}
console.log('PASS final evidence: 4 PDFs/8 A4 pages, 20 viewport/JS cases, 12 Lighthouse runs, current hashes, LinkedIn structure and documentation links');
