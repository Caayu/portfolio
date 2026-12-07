// Etapa 03: capturas (viewport, página completa, seção de projetos) e medidas de composição.
// Uso: node shots3.mjs <url> <outDir> [larguras separadas por vírgula]
import { chromium } from 'playwright';import fs from 'node:fs/promises';import path from 'node:path';
const [,,base,out,only]=process.argv;await fs.mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const all=[[1920,1080],[1440,900],[768,1024],[390,844],[320,568]];const sizes=process.env.SIZES?process.env.SIZES.split(',').map(s=>s.split('x').map(Number)):only?all.filter(s=>only.split(',').includes(String(s[0]))):all;
for(const [w,h] of sizes){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.type()+': '+m.text())});
 p.on('requestfailed',r=>errors.push('failed: '+r.url()));
 await p.goto(base,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:path.join(out,`${w}x${h}.png`)});
 const H=await p.evaluate(()=>document.documentElement.scrollHeight);
 for(let y=0;y<H;y+=h*0.8){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(60);}
 await p.waitForLoadState('networkidle');await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);
 await p.screenshot({path:path.join(out,`${w}x${h}-full.jpg`),type:'jpeg',quality:82,fullPage:true});
 if(process.env.CROP)await p.locator('#projetos').screenshot({path:path.join(out,`${w}x${h}-projetos.png`)});
 const m=await p.evaluate(()=>{
  const W=document.documentElement.clientWidth;
  const fit=s=>{const e=document.querySelector(s);if(!e)return null;e.style.width='max-content';e.style.justifySelf='start';const tw={width:e.getBoundingClientRect().width};e.style.width='';e.style.justifySelf='';const pr=e.parentElement.getBoundingClientRect();return {text:Math.round(tw.width),self:Math.round(e.getBoundingClientRect().width),parent:Math.round(pr.width),fs:Math.round(parseFloat(getComputedStyle(e).fontSize))}};
  const imgs=[...document.querySelectorAll('#projetos img')].map(i=>({src:i.getAttribute('src'),shown:Math.round(i.getBoundingClientRect().width),natural:i.naturalWidth,ok:i.complete&&i.naturalWidth>0}));
  const out=[...document.querySelectorAll('body *')].filter(e=>{const x=e.getBoundingClientRect();return x.width>0&&(x.right>W+0.5||x.left<-0.5)&&!e.closest('.hero')&&getComputedStyle(e).position!=='fixed'}).map(e=>(e.className&&e.className.baseVal===undefined?e.className:e.tagName)+':'+Math.round(e.getBoundingClientRect().left)+'..'+Math.round(e.getBoundingClientRect().right)).slice(0,8);
  const small=[...document.querySelectorAll('#projetos a')].map(a=>{const x=a.getBoundingClientRect();return {t:a.textContent.trim().replace(/\s+/g,' ').slice(0,30),w:Math.round(x.width),h:Math.round(x.height)}}).filter(a=>a.h<44||a.w<44);
  return {scrollW:document.documentElement.scrollWidth,clientW:W,pageH:document.documentElement.scrollHeight,sectionH:Math.round(document.querySelector('#projetos').getBoundingClientRect().height),
   titles:{lead:fit('.lead-title'),farm:fit('.farm-title'),cerne:fit('.cerne-title'),material:fit('.material-title'),ink:fit('.ink-title')},imgs,beyondViewport:out,targetsUnder44:small};
 });
 console.log(JSON.stringify({w,h,errors,...m}));await c.close();
}
await b.close();
