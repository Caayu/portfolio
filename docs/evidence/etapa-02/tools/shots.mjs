import { chromium } from 'playwright';import fs from 'node:fs/promises';import path from 'node:path';
const [,,base,out,full]=process.argv;await fs.mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const res=[];
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.type()+': '+m.text())});
 await p.goto(base,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 await p.screenshot({path:path.join(out,`${w}x${h}.png`)});
 if(full)await p.screenshot({path:path.join(out,`${w}x${h}-full.png`),fullPage:true});
 const m=await p.evaluate(()=>{const r=s=>{const e=document.querySelector(s).getBoundingClientRect();return [Math.round(e.top),Math.round(e.bottom),Math.round(e.left),Math.round(e.right)]};
  return {scrollW:document.documentElement.scrollWidth,hero:r('.hero'),intro:r('.intro'),fig:r('.mesh-study'),actions:r('.actions'),contact:r('.text-link'),proj:r('#titulo-projetos'),
  overflow:[...document.querySelectorAll('.hero *')].filter(e=>{const x=e.getBoundingClientRect();return x.right>innerWidth+0.5||x.left<-0.5}).map(e=>e.className||e.tagName).slice(0,5)}});
 res.push({w,h,errors,...m});await c.close();
}
await b.close();console.log(res.map(r=>JSON.stringify(r)).join('\n'));
