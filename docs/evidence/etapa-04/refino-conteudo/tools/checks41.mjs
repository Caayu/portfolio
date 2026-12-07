import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const require = createRequire(new URL('../../../../../../.audit-tools/package.json', import.meta.url));
const { chromium } = require('playwright');
const out = new URL('../', import.meta.url);
const b = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const result = {date:new Date().toISOString(),viewports:[]};
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]) {
  const c = await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
  const p = await c.newPage(); const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text());});
  p.on('requestfailed',r=>errors.push(r.url()));
  await p.goto('http://localhost:5122/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
  const info = {w,h,errors};
  info.structure=await p.locator('#experiencia').evaluate(e=>({articles:e.querySelectorAll('article').length,history:e.querySelectorAll('ol li').length,dates:e.querySelectorAll('time[datetime]').length,headings:[...e.querySelectorAll('h2,h3,h4')].map(x=>x.tagName+': '+x.textContent),scope:e.querySelector('.career-scope').textContent.trim()}));
  assert.equal(info.structure.articles,5);assert.equal(info.structure.history,7);assert.equal(info.structure.dates,24);
  info.overflow=await p.evaluate(()=>({page:document.documentElement.scrollWidth>innerWidth,section:[...document.querySelectorAll('#experiencia *, #tecnologias *')].filter(e=>{const r=e.getBoundingClientRect();return r.width && (r.right>innerWidth+1||r.left< -1)}).map(e=>e.tagName+'.'+e.className)}));
  info.technologies=await p.locator('#tecnologias').textContent();
  for(const term of ['Java','Spring Boot','Kafka','.NET','GraphQL','Arquitetura orientada a eventos'])assert(info.technologies.includes(term));
  info.records=await p.locator('#experiencia .career-history li, #experiencia article').count();assert.equal(info.records,12);
  info.cadmusLinks=await p.locator('#experiencia h3, #experiencia h4').filter({hasText:'Cadmus Soluções em TI'}).count();assert.equal(info.cadmusLinks,2);
  assert.equal(info.overflow.page,false);assert.equal(info.overflow.section.length,0);
  await p.locator('#experiencia').screenshot({path:new URL(`screens/${w}x${h}-experiencia.png`,out).pathname.replace(/^\/(.:)/,'$1')});
  await p.locator('#tecnologias').screenshot({path:new URL(`screens/${w}x${h}-tecnologias.png`,out).pathname.replace(/^\/(.:)/,'$1')});
  // Capturas determinísticas dos elementos preservados após carregar imagens lazy.
  const snapshots=async page=>{
    await page.addStyleTag({content:"html { scroll-behavior: auto !important; }"}); await page.mouse.move(0,0); const shots=[];
    for(const selector of ['.topbar','.hero','#projetos']){
      const e=page.locator(selector);await e.scrollIntoViewIfNeeded();
      if(selector==='#projetos')for(const img of await e.locator('img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());}
      shots.push(await e.screenshot({animations:'disabled'}));
    }return shots;
  };
  const after=await snapshots(p);const q=await c.newPage();await q.goto('http://localhost:5121/',{waitUntil:'networkidle'});await q.evaluate(()=>document.fonts.ready);const before=await snapshots(q);
  info.preserved=Object.fromEntries(['topbar','hero','fiveProjectPlates'].map((x,i)=>[x,after[i].equals(before[i])]));info.pixelComparison={};
  for(let i=0;i<3;i++){
    const diff=await p.evaluate(async urls=>{
      const imgs=await Promise.all(urls.map(src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.src=src;})));
      const [a,b]=imgs.map(im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);return ctx.getImageData(0,0,im.width,im.height).data;});
      let changed=0,maxDelta=0;for(let k=0;k<a.length;k+=4){let delta=0;for(let j=0;j<4;j++)delta=Math.max(delta,Math.abs(a[k+j]-b[k+j]));if(delta)changed++;maxDelta=Math.max(maxDelta,delta);}
      return {sameDimensions:imgs[0].width===imgs[1].width&&imgs[0].height===imgs[1].height,changedPixels:changed,totalPixels:imgs[0].width*imgs[0].height,maxDelta};
    },[after[i],before[i]].map(x=>'data:image/png;base64,'+x.toString('base64')));
    info.pixelComparison[['topbar','hero','fiveProjectPlates'][i]]=diff;assert(diff.sameDimensions);assert(diff.changedPixels/diff.totalPixels<0.0001);
  }
  // A seção é texto estático; verificar passagem por teclado entre links vizinhos.
  await p.locator('#projetos a').last().focus();await p.keyboard.press('Tab');
  info.keyboard=await p.evaluate(()=>({target:document.activeElement.getAttribute("href"),inContact:!!document.activeElement.closest("#contato"),outline:getComputedStyle(document.activeElement).outlineStyle,outlineWidth:getComputedStyle(document.activeElement).outlineWidth}));
  assert(info.keyboard.inContact);assert.notEqual(info.keyboard.outline,'none');
  await p.locator('#mesh-canvas').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Home');
  await p.getByRole('button',{name:'Malha',exact:true}).click();info.mesh=await p.getByRole('button',{name:'Malha',exact:true}).getAttribute('aria-pressed');assert.equal(info.mesh,'true');
  if(w<500){await p.locator('.nav-toggle').click();await p.getByRole('navigation').getByRole('link',{name:'Experiência',exact:true}).click();info.nav=await p.evaluate(()=>location.hash);assert.equal(info.nav,'#experiencia');}
  assert.equal(errors.length,0);result.viewports.push(info);await c.close();
}
result.noJS=[];
for(const [w,h] of [[1440,900],[390,844]]){
  const c=await b.newContext({javaScriptEnabled:false,viewport:{width:w,height:h}});const p=await c.newPage();await p.goto('http://localhost:5122/',{waitUntil:'load'});
  const text=(await p.locator('#experiencia').textContent()).replace(/\s+/g,' ');
  for(const company of ['Nkey','Fidúcia SCM','Caixa Vida e Previdência','RD','Accenture Brasil','act digital','Entelgy','IOUU','Cadmus Soluções em TI','Tegra','Bonsai UX'])assert(text.includes(company));
  await p.locator('#experiencia').screenshot({path:new URL(`screens/${w}x${h}-sem-js.png`,out).pathname.replace(/^\/(.:)/,'$1')});result.noJS.push({w,experiences:12,words:text.split(/\s+/).length});await c.close();
}
const c=await b.newContext({reducedMotion:'reduce'});const p=await c.newPage();await p.goto('http://localhost:5122/');result.reducedMotion=await p.locator('#experiencia').evaluate(e=>[e,...e.querySelectorAll('*')].every(x=>{const s=getComputedStyle(x);return s.animationName==='none'&&s.transitionDuration.split(',').every(d=>parseFloat(d)===0)}));assert(result.reducedMotion);
await b.close();await fs.writeFile(new URL('browser-checks.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
