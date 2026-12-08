import fs from 'node:fs/promises';
import os from 'node:os';
import {createHash} from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {instrument} from './instrument.mjs';
const require=createRequire(path.resolve('.audit-tools/package.json')), {chromium}=require('playwright');
const root='github-pages',out=root+'/docs/evidence/etapa-09',url='http://localhost:5288/portfolio/';
const server=spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/serve.mjs',root,'5288','0'],{stdio:'ignore',windowsHide:true});process.on('exit',()=>server.kill());
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const core=(await fs.readFile(root+'/malha-core.js','utf8')).replaceAll('\r\n','\n');
const bootstrap=(await fs.readFile(root+'/malha.js','utf8')).replace('  renderer.draw();','  window.rendererProbe = renderer;\n  renderer.draw();');
const original=(await fs.readFile('.audit-tools/etapa09-before/malha.js','utf8')).replaceAll('\r\n','\n');
const baseline=original.replace('drawFrame();\n  draw();','window.rendererProbe = {draw,set:(y,p,m)=>{view={yaw:y,pitch:p};mode=m;}};\n  drawFrame();\n  draw();');
const cached=core.replace('  function applyHalftone() {',`  const distances = new Uint8Array(360*360);\n  for(let y=0;y<360;y++)for(let x=0;x<360;x++){const row=Math.floor(y/5),dx=((x+(row%2)*2.5)%5)-2.5,dy=(y%5)-2.5;distances[y*360+x]=(dx*dx+dy*dy)*4;}\n  function applyHalftone() {`)
  .replace('const bright = dx * dx + dy * dy < shade * 12.4;','const bright = distances[y*360+x] / 4 < shade * 12.4;')
  .replace(/        const row = Math.floor\(y \/ 5\);\n        const dx =[^;]+;/,'');
const stats=samples=>Object.fromEntries(Object.keys(samples[0]).map(k=>{const s=samples.map(x=>x[k]).sort((a,b)=>a-b);return [k,{p50:s[Math.ceil(s.length*.5)-1],p95:s[Math.ceil(s.length*.95)-1],p99:s[Math.ceil(s.length*.99)-1]}]}));
const data={date:new Date().toISOString(),sourceSha256:createHash('sha256').update(core).digest('hex'),environment:{cpu:os.cpus()[0].model,logicalCPUs:os.cpus().length,memory:os.totalmem(),os:`${os.type()} ${os.release()} ${os.arch()}`,node:process.version,browser:browser.version(),viewport:[1440,900],dpr:1,canvas:[620,430],headless:true},protocol:{warmup:60,samples:300,orientations:60,blocks:3,order:'baseline/shared/cached; cached/shared/baseline; shared/baseline/cached',quantiles:'nearest rank',cacheBytes:129600,concurrency:'No exclusive host-load enforcement. Run without simultaneous browser/Lighthouse checks; document any overlap in output metadata.'},runs:[],pixelComparison:[],dprRuns:[]};
async function pageFor(variant,timed=false,dpr=1,width=1440) {
 const p=await browser.newPage({viewport:{width,height:width===390?844:900},deviceScaleFactor:dpr});
 await p.route('**/malha.js',r=>r.fulfill({contentType:'text/javascript',body:variant==='baseline'?(timed?instrument(original):baseline):bootstrap}));
 if(variant!=='baseline')await p.route('**/malha-core.js',r=>r.fulfill({contentType:'text/javascript',body:timed?instrument(variant==='cached'?cached:core,true):(variant==='cached'?cached:core)}));
 await p.goto(url,{waitUntil:'networkidle'});return p;
}
async function measure(p,mode,timed,count=300) {
 return p.evaluate(({mode,timed,count})=>{const r=window.rendererProbe,samples=[];for(let i=-60;i<count;i++){const n=(i+60)%60;r.set(-.34+n*.047,.65+Math.sin(n*.21)*.7,mode);const t=performance.now();r.draw();const total=performance.now()-t;if(i>=0)samples.push(timed?{...r.probe,total}:{total});}return samples;},{mode,timed,count});
}
try {
 // Byte equality for the candidate against the shared renderer across all 60 poses.
 const [a,b]=await Promise.all([pageFor('shared'),pageFor('cached')]);
 for(let n=0;n<60;n++) {
  const images=await Promise.all([a,b].map(p=>p.evaluate(n=>{window.rendererProbe.set(-.34+n*.047,.65+Math.sin(n*.21)*.7,'print');window.rendererProbe.draw();return document.querySelector('canvas').toDataURL();},n)));
  assert.equal(images[0],images[1],'cached pixel comparison '+n);data.pixelComparison.push({pose:n,equal:true});
 }await a.close();await b.close();
 const orders=[['baseline','shared','cached'],['cached','shared','baseline'],['shared','baseline','cached']];
 for(let block=0;block<3;block++)for(const variant of orders[block]) {
  const p=await pageFor(variant);
  for(const mode of ['print','wire']) {const samples=await measure(p,mode,false);const run={block,variant,mode,timed:false,stats:stats(samples),samples};data.runs.push(run);console.log(block,variant,mode,run.stats.total);}
  await p.close();
 }
 for(const variant of ['shared','cached']) {
  const p=await pageFor(variant,true);
  for(const mode of ['print','wire']) {const samples=await measure(p,mode,true);data.runs.push({variant,mode,timed:true,stats:stats(samples),samples});}
  await p.close();
 }
 for(const dpr of [1,2,3])for(const width of [1440,390]) {
  const p=await pageFor('shared',false,dpr,width);
  for(const mode of ['print','wire']){const samples=await measure(p,mode,false);data.dprRuns.push({dpr,width,mode,stats:stats(samples),samples});}await p.close();
 }
 await fs.writeFile(out+'/performance.json',JSON.stringify(data,null,2));
}finally{await browser.close();server.kill();}
