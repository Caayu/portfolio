import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {root,pages} from './translate.mjs';
const require=createRequire(path.resolve('.audit-tools/package.json')),{chromium}=require('playwright');
const out=root+'/docs/evidence/etapa-10/screens';
const server=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',root,'5358','0'],{stdio:'ignore',windowsHide:true});process.on('exit',()=>server.kill());
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const name of ['curve','tube','halftone'])for(const mobile of [false,true])for(const en of [false,true]){
  const p=await browser.newPage({viewport:{width:mobile?320:1000,height:mobile?1050:370}});
  await p.goto(`http://localhost:5358/portfolio/lab/toroidal-knot/${name}${mobile?'-mobile':''}.svg${en?'#en':''}`);
  await p.screenshot({path:`${out}/diagram-${name}${mobile?'-mobile':''}-${en?'en':'pt'}.png`});await p.close();
 }
 // Contact sheets show each opening at every viewport and scripting state.
 for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]])for(const js of [true,false]){
  const cards=[];for(const file of pages)for(const en of [false,true]){
   const label=`${en?'en':'pt'}-${file==='index.html'?'home':file.split('/').at(-2)}`;
   const img=await fs.readFile(`${out}/${label}-${w}${js?'':'-nojs'}.jpg`);
   // Full-page captures are cropped to the viewport using their natural aspect ratio.
   cards.push(`<figure><figcaption>${label} / ${w} / ${js?'JS':'no JS'}</figcaption><div style="height:${Math.round(h/w*300)}px"><img src="data:image/jpeg;base64,${img.toString('base64')}" /></div></figure>`);
  }
  const p=await browser.newPage({viewport:{width:1280,height:900}});await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:12px;background:#ddd;display:grid;grid-template-columns:repeat(4,300px);gap:12px;font:12px sans-serif}figure{margin:0;background:#fff}figcaption{padding:8px}figure div{overflow:hidden}img{width:300px;display:block}</style>${cards.join('')}`);await p.locator('img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));await p.screenshot({path:`${out}/sheet-${w}${js?'':'-nojs'}.jpg`,fullPage:true,quality:80});await p.close();
 }
}finally{await browser.close();server.kill();}
console.log('PASS: 12 full diagrams and 10 contact sheets');
