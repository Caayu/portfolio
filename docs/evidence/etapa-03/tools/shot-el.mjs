// Captura um elemento em vários tamanhos. Uso: node shot-el.mjs <url> <seletor> <outDir> <prefixo>
import { chromium } from 'playwright';import fs from 'node:fs/promises';import path from 'node:path';
const [,,base,sel,out,prefix='el']=process.argv;await fs.mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const sizes=(process.env.SIZES||'1920x1080,1440x900,768x1024,390x844,320x568').split(',').map(s=>s.split('x').map(Number));
for(const [w,h] of sizes){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())});p.on('requestfailed',r=>errors.push('failed '+r.url()));
 await p.goto(base,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.locator(sel).scrollIntoViewIfNeeded();await p.waitForLoadState('networkidle');await p.waitForTimeout(300);
 await p.locator(sel).screenshot({path:path.join(out,`${prefix}-${w}x${h}.png`)});
 const m=await p.evaluate(sel=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,h:Math.round(document.querySelector(sel).getBoundingClientRect().height),
  cols:[...document.querySelectorAll('.plate-pair > article')].map(a=>Math.round(a.getBoundingClientRect().height)),
  imgs:[...document.querySelectorAll(sel+' img')].map(i=>({src:i.getAttribute('src'),shown:Math.round(i.getBoundingClientRect().width)+'x'+Math.round(i.getBoundingClientRect().height),natural:i.naturalWidth+'x'+i.naturalHeight,ok:i.complete&&i.naturalWidth>0})),
  links:[...document.querySelectorAll(sel+' a')].map(a=>{const r=a.getBoundingClientRect();return a.textContent.trim().replace(/\s+/g,' ').slice(0,28)+' '+Math.round(r.width)+'x'+Math.round(r.height)})}),sel);
 console.log(JSON.stringify({w,errors,...m}));await c.close();}
await b.close();
