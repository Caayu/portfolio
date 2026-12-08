import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
const require=createRequire(path.resolve('.audit-tools/package.json')),{chromium}=require('playwright');
const root='github-pages',out=root+'/docs/evidence/hero-core';
const server=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',root,'5391','0'],{stdio:'ignore',windowsHide:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const p=await browser.newPage();await p.goto('http://localhost:5391/portfolio/',{waitUntil:'networkidle'});
 const rows=await p.evaluate(async()=>{
  const {createRenderer}=await import('./malha-core.js'),{createCoreRenderer}=await import('./nucleo-core.js');
  const rows=[];
  for(const [object,create,modes] of [['toroidal-baseline',createRenderer,['print','wire']],['computational-core',createCoreRenderer,['print','exploded','compact','wire']]]) {
   const c=document.createElement('canvas');c.width=620;c.height=430;const r=create(c),g=c.getContext('2d');
   for(const mode of modes) {
    const times=[];
    for(let i=0;i<65;i++) {r.set(-.34+i*.045,.65,mode);const t=performance.now();r.draw();g.getImageData(0,0,1,1);if(i>4)times.push(performance.now()-t);}
    times.sort((a,b)=>a-b);rows.push({object,mode,samples:times.length,medianMs:times[30],p95Ms:times[57],maxMs:times.at(-1)});
   }
  }
  return rows;
 });
 const report={date:new Date().toISOString(),browser:browser.version(),method:'same headless Chrome, intrinsic 620x430, 5 warmups + 60 samples per mode; draw plus synchronous 1px canvas readback; no CPU throttle; excludes display presentation',rows};
 await fs.writeFile(out+'/renderer-performance.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally {await browser.close();server.kill();}
