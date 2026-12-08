import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
import {instrument} from './instrument.mjs';
const require = createRequire(path.resolve('.audit-tools/package.json'));
const {chromium} = require('playwright');
const root='github-pages', out=root+'/docs/evidence/etapa-09';
await fs.mkdir(out+'/screens',{recursive:true});
await fs.mkdir('.audit-tools/etapa09-before',{recursive:true});
execFileSync('git',['-C',root,'archive','--format=tar','--output=../.audit-tools/etapa09-before.tar','072e95c','index.html','style.css','app.js','malha.js','favicon.svg','assets']);
execFileSync('tar',['-xf','.audit-tools/etapa09-before.tar','-C','.audit-tools/etapa09-before']);
const server=spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/serve.mjs','.audit-tools/etapa09-before','5269','0'],{stdio:'ignore',windowsHide:true});
process.on('exit',()=>server.kill());
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
  const viewports=[[1920,1080],[1440,900],[768,1024],[390,844],[320,568]];
  for (const [w,h] of viewports) {
    const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
    await p.goto('http://localhost:5269/portfolio/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
    await p.locator('.hero').screenshot({path:out+`/screens/hero-before-${w}.png`});await p.close();
  }
  const original=(await fs.readFile('.audit-tools/etapa09-before/malha.js','utf8')).replaceAll('\r\n','\n');
  const results=[];
  for(const timed of [false,true]) {
    const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
    const exposed=original.replace('drawFrame();\n  draw();','window.rendererProbe = { draw, set: (y,p,m) => {view={yaw:y,pitch:p};mode=m;} };\n  drawFrame();\n  draw();');
    await p.route('**/malha.js',r=>r.fulfill({contentType:'application/javascript',body:timed?instrument(original):exposed}));
    await p.goto('http://localhost:5269/portfolio/',{waitUntil:'networkidle'});
    for(const mode of ['print','wire']) {
      const samples=await p.evaluate(({mode,timed})=>{
        const r=window.rendererProbe, samples=[];
        for(let i=-60;i<300;i++) {
          const n=(i+60)%60;r.set(-.34+n*.047,.65+Math.sin(n*.21)*.7,mode);
          const start=performance.now();r.draw();const total=performance.now()-start;
          if(i>=0)samples.push(timed?{...r.probe,total}:{total});
        }return samples;
      },{mode,timed});
      const stats=Object.fromEntries(Object.keys(samples[0]).map(k=>{const s=samples.map(x=>x[k]).sort((a,b)=>a-b);return [k,{p50:s[Math.ceil(s.length*.5)-1],p95:s[Math.ceil(s.length*.95)-1],p99:s[Math.ceil(s.length*.99)-1]}]}));
      results.push({mode,timed,samples,stats}); console.log(mode,timed,stats);
    }await p.close();
  }
  await fs.writeFile(out+'/baseline.json',JSON.stringify({date:new Date().toISOString(),base:'072e95c8d0ce6692caaccac0961354d51a3c36fd',environment:{cpu:os.cpus()[0].model,logicalCPUs:os.cpus().length,memory:os.totalmem(),os:`${os.type()} ${os.release()} ${os.arch()}`,browser:browser.version(),viewport:[1440,900],dpr:1,canvas:[620,430],region:[360,360],headless:true,gpuFlags:'default (no --disable-gpu)'},protocol:{warmup:60,samples:300,orientations:60,quantiles:'nearest rank',total:'uninstrumented synchronous draw call; separate diagnostic run for stages',paths:'includes face vectors, normal, lighting and path commands',raster:'fill/stroke submission time, not complete asynchronous browser work'},results},null,2));
} finally {await browser.close();server.kill();}
