// Etapa 03: verificações funcionais da seção de projetos.
// Uso: node checks3.mjs <urlDepois> <urlAntes> <outDir>
import { chromium } from 'playwright';import fs from 'node:fs/promises';import path from 'node:path';
const [,,base,before,outDir]=process.argv;await fs.mkdir(outDir,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const out={date:new Date().toISOString(),screens:[]};
const sizes=[[1920,1080],[1440,900],[768,1024],[390,844],[320,568]];
for(const [w,h] of sizes){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500,permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())});p.on('requestfailed',r=>errors.push('failed '+r.url()));
 await p.goto(base,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 const t={};
 // Estrutura estática: headings, conteúdo por projeto e dimensões reservadas.
 t.structure=await p.evaluate(()=>[...document.querySelectorAll('#projetos article')].map(a=>{const img=a.querySelector('img');return {id:a.id,h3:a.querySelector('h3')?.textContent.trim().replace(/\s+/g,' '),kind:a.querySelector('.plate-mark span')?.textContent.trim(),lede:!!a.querySelector('.lede')?.textContent.trim(),tech:[...a.querySelectorAll('.stack li, .ficha dd')].length,
  img:{alt:!!img.alt,w:img.getAttribute('width'),h:img.getAttribute('height'),lazy:img.loading},github:a.querySelector('a[href^="https://github.com/Caayu/"]')?.href,demo:a.querySelector('.play-link')?.href||null}}));
 t.headings=await p.evaluate(()=>[...document.querySelectorAll('#projetos h2, #projetos h3, #projetos h4')].map(e=>e.tagName+':'+e.textContent.trim().replace(/\s+/g,' ')));
 // Teclado: percorre todos os links da seção e confirma foco visível.
 await p.locator('#projetos a').first().focus();const n=await p.locator('#projetos a').count();const order=[];
 for(let i=0;i<n;i++){order.push(await p.evaluate(()=>{const e=document.activeElement;const o=getComputedStyle(e);const r=e.getBoundingClientRect();return {t:e.textContent.trim().replace(/\s+/g,' ').slice(0,44),inSection:!!e.closest('#projetos'),outline:o.outlineStyle!=='none'&&parseFloat(o.outlineWidth)>=2,inView:r.top>=0&&r.bottom<=innerHeight+1,w:Math.round(r.width),h:Math.round(r.height)}}));await p.keyboard.press('Tab');}
 t.keyboard={links:n,allInSection:order.every(o=>o.inSection),allOutlined:order.every(o=>o.outline),allScrolledIntoView:order.every(o=>o.inView),order:order.map(o=>o.t)};
 t.touchTargetsUnder44=w<=768?order.filter(o=>o.h<44||o.w<44).map(o=>`${o.t} ${o.w}x${o.h}`):'n/a (ponteiro fino)';
 // Índice: âncoras levam à prancha correspondente.
 t.anchors=[];for(const id of ['agi-engine','fazendinha','cerne','material-studio','vendaguard']){await p.evaluate(()=>scrollTo(0,0));await p.locator(`.work-index a[href="#${id}"]`).click();await p.waitForTimeout(900);t.anchors.push(await p.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();return location.hash==='#'+id&&r.top>=-2&&r.top<innerHeight*0.5},id));}
 t.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
 // Funcionalidades preservadas de app.js e do hero.
 t.canvasVisible=await p.locator('#mesh-canvas').isVisible();
 if(w<=760){await p.evaluate(()=>scrollTo(0,0));await p.locator('.nav-toggle').click();t.menuOpen=await p.locator('.nav-toggle').getAttribute('aria-expanded');await p.keyboard.press('Escape');t.menuClosed=await p.locator('.nav-toggle').getAttribute('aria-expanded');}
 await p.locator('#copy-email').click();await p.waitForTimeout(150);t.copyStatus=await p.locator('#copy-status').textContent();
 t.removed=await p.evaluate(()=>({dialog:!document.querySelector('dialog'),rail:!document.querySelector('.rail,#project-rail,.slider-nav'),noscriptList:!document.querySelector('#projetos noscript')}));
 // Hero idêntico ao commit aprovado (comparação de pixels do cabeçalho + hero).
 const shotHero=async url=>{const q=await c.newPage();await q.goto(url,{waitUntil:'networkidle'});await q.evaluate(()=>document.fonts.ready);await q.waitForTimeout(250);const r=await q.evaluate(()=>{const a=document.querySelector('.topbar').getBoundingClientRect(),z=document.querySelector('.hero').getBoundingClientRect();return {x:0,y:a.top,width:innerWidth,height:z.bottom-a.top}});const buf=await q.screenshot({clip:r,fullPage:true});await q.close();return {buf,h:Math.round(r.height)}};
 const [ha,hb]=[await shotHero(base),await shotHero(before)];t.heroIdenticalToApproved=ha.buf.equals(hb.buf);t.heroHeight=[hb.h,ha.h];
 out.screens.push({w,h,errors,...t});await c.close();
}
// Reduced motion
const rm=await b.newContext({reducedMotion:'reduce',viewport:{width:1440,height:900}});const rp=await rm.newPage();const rerr=[];rp.on('pageerror',e=>rerr.push(e.message));await rp.goto(base,{waitUntil:'networkidle'});
out.reducedMotion={errors:rerr,scrollBehavior:await rp.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),
 animated:await rp.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&s.animationDuration!=='0s'}).length),
 transitionsInSection:await rp.evaluate(()=>[...document.querySelectorAll('#projetos *')].filter(e=>getComputedStyle(e).transitionDuration.split(',').some(d=>parseFloat(d)>0)).length)};
const nm=await b.newContext({viewport:{width:1440,height:900}});const np0=await nm.newPage();await np0.goto(base,{waitUntil:'networkidle'});
out.motionDefault={animatedInSection:await np0.evaluate(()=>[...document.querySelectorAll('#projetos *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'}).length)};
// Sem JavaScript
for(const [w,h] of [[1440,900],[390,844]]){
 const nj=await b.newContext({javaScriptEnabled:false,viewport:{width:w,height:h}});const np=await nj.newPage();await np.goto(base,{waitUntil:'load'});
 const info={w,titles:await np.locator('#projetos h3').allInnerTexts(),ledes:await np.locator('#projetos .lede').count(),github:await np.locator('#projetos a[href^="https://github.com/Caayu/"]').count(),demo:await np.locator('#projetos .play-link').getAttribute('href'),indexLinks:await np.locator('.work-index a').count(),
  words:(await np.locator('#projetos').innerText()).split(/\s+/).length};
 // imagens lazy: rolar com a roda do mouse para carregá-las antes da captura
 for(let i=0;i<40;i++){await np.mouse.wheel(0,h*0.8);await np.waitForTimeout(80);}await np.waitForTimeout(400);for(let i=0;i<40;i++)await np.mouse.wheel(0,-h);await np.waitForTimeout(300);
 info.imagesLoaded=await np.locator('#projetos img').evaluateAll(a=>a.filter(i=>i.complete&&i.naturalWidth>0).length).catch(()=>'n/d');
 await np.screenshot({path:path.join(outDir,`${w}x${h}-sem-js.jpg`),type:'jpeg',quality:82,fullPage:true});
 (out.noJS??=[]).push(info);await nj.close();
}
await b.close();
// Links externos e arquivos locais
const urls=['https://github.com/Caayu/agi-engine','https://github.com/Caayu/fazendinha','https://github.com/Caayu/cerne-dev','https://github.com/Caayu/agi-material-studio','https://github.com/Caayu/venda-guard','https://caayu.github.io/fazendinha/',base+'assets/cerne.webp',base+'assets/material.webp'];
out.links=[];for(const u of urls){try{const r=await fetch(u,{redirect:'follow'});out.links.push({url:u,status:r.status});}catch(e){out.links.push({url:u,error:String(e)});}}
await fs.writeFile(path.join(outDir,'browser-checks.json'),JSON.stringify(out,null,1));
const s=out.screens.map(x=>({w:x.w,errors:x.errors,kb:[x.keyboard.links,x.keyboard.allInSection,x.keyboard.allOutlined,x.keyboard.allScrolledIntoView],touch:x.touchTargetsUnder44,anchors:x.anchors,overflow:x.overflow,menu:[x.menuOpen,x.menuClosed],copy:x.copyStatus,removed:x.removed,hero:x.heroIdenticalToApproved,heroH:x.heroHeight,canvas:x.canvasVisible}));
console.log(JSON.stringify(s,null,0));console.log(JSON.stringify(out.screens[0].structure));console.log(out.screens[0].headings);console.log(JSON.stringify({rm:out.reducedMotion,md:out.motionDefault,noJS:out.noJS,links:out.links}));
