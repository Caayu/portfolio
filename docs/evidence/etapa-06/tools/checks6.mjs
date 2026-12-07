import { chromium } from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
const servers=[spawn(process.execPath,['.audit-tools/serve5.mjs','github-pages','5136','100'],{stdio:'ignore',windowsHide:true}),spawn(process.execPath,['.audit-tools/serve5.mjs','.audit-tools/etapa06-before','5137','100'],{stdio:'ignore',windowsHide:true})];
process.on('exit',()=>servers.forEach(s=>s.kill()));await new Promise(r=>setTimeout(r,600));
const root=new URL('../github-pages/docs/evidence/etapa-06/',import.meta.url),base='http://localhost:5136/portfolio/',before='http://localhost:5137/portfolio/';
await fs.mkdir(new URL('screens/',root),{recursive:true});
const file=u=>u.pathname.replace(/^\/(.:)/,'$1');
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const result={date:new Date().toISOString(),browser:b.version(),viewports:[],noJS:[],preservation:[]};
const pages=[['home',''],['vale-verde','projects/vale-verde/'],['agi-engine','projects/agi-engine/']];
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});const entry={w,h,pages:{}};
 for(const [name,path] of pages){
  const p=await c.newPage(),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())});p.on('requestfailed',r=>errors.push(r.url()));p.on('response',r=>{requests.push(r.url());if(r.status()>=400)errors.push(r.status()+': '+r.url())});
  await p.goto(base+path,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.addStyleTag({content:'html { scroll-behavior: auto !important; }'});
  for(const im of await p.locator('img').all()){if(await im.isVisible())await im.scrollIntoViewIfNeeded();await im.evaluate(i=>i.decode());}
  const d={errors,overflow:await p.evaluate(()=>({page:document.documentElement.scrollWidth>innerWidth,offenders:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.left< -1||r.right>innerWidth+1)}).map(e=>e.tagName+'.'+e.className).slice(0,20)}))};
  assert(!d.overflow.page,JSON.stringify({w,name,...d.overflow}));assert.equal(d.overflow.offenders.length,0,JSON.stringify({w,name,...d.overflow}));
  d.images=await p.locator('img').evaluateAll(xs=>xs.map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0,declared:!!(i.getAttribute('width')&&i.getAttribute('height'))})));assert(d.images.every(i=>i.loaded&&i.declared));
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:file(new URL('screens/'+name+'-'+w+'x'+h+'.png',root))});
  if(name==='vale-verde')await p.screenshot({path:file(new URL('screens/'+name+'-'+w+'x'+h+'-full.jpg',root)),fullPage:true,type:'jpeg',quality:78});
  if(name==='home'){
   const farm=p.locator('#fazendinha');assert.equal(await farm.locator('a[href="projects/vale-verde/"]').count(),1);assert.equal(await farm.locator('a[href="https://caayu.github.io/fazendinha/"]').count(),1);assert.equal(await farm.locator('a[href="https://github.com/Caayu/fazendinha"]').count(),1);
   await farm.screenshot({path:file(new URL('screens/home-farm-'+w+'x'+h+'.png',root))});
   await farm.locator('.case-link').focus();await p.keyboard.press('Enter');await p.waitForURL('**/portfolio/projects/vale-verde/');await p.goBack({waitUntil:'networkidle'});
   const q=await c.newPage();await q.goto(before,{waitUntil:'networkidle'});await q.evaluate(()=>document.fonts.ready);
   const preserve={w,selectors:{}};
   for(const sel of ['.topbar','.hero','#agi-engine','#experiencia','#tecnologias','#contato','.plate-cerne','.plate-pair']){
    const dom=await Promise.all([p,q].map(pg=>pg.locator(sel).evaluate(e=>({html:e.outerHTML,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))));assert.deepEqual(dom[0],dom[1],sel+' '+w);preserve.selectors[sel]={identicalMarkup:true,identicalDimensions:true};
    if(['.topbar','.hero'].includes(sel)){
     const shots=await Promise.all([p,q].map(pg=>pg.locator(sel).screenshot({animations:'disabled'})));
     assert(shots[0].equals(shots[1]),sel+' pixels '+w);preserve.selectors[sel].identicalPixels=true;
    }
   }
   result.preservation.push(preserve);await q.close();
  }else{
   d.chapters=await p.locator('.case-chapter').count();assert.equal(d.chapters,9);d.anchors=await p.locator('a[href^="#"]').evaluateAll(xs=>xs.map(a=>({href:a.hash,exists:!!document.getElementById(a.hash.slice(1))})));assert(d.anchors.every(x=>x.exists));
   await p.goto(base+path,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);const count=await p.locator('a').count();d.keyboard={links:count,passed:0};
   for(let i=0;i<count;i++){await p.keyboard.press('Tab');const f=await p.evaluate(()=>({tag:document.activeElement.tagName,focus:document.activeElement.matches(':focus-visible'),outline:parseFloat(getComputedStyle(document.activeElement).outlineWidth)}));assert.equal(f.tag,'A');assert(f.focus&&f.outline>=2);d.keyboard.passed++;}
   const anchor=name==='vale-verde'?'#persistencia':'#fisica';await p.locator('.case-index a[href="'+anchor+'"]').click();assert.equal(await p.evaluate(()=>location.hash),anchor);
   d.embeds=await p.locator('iframe,video,script').count();assert.equal(d.embeds,0);assert(!requests.some(u=>/\.wasm|\.mp4/.test(u)));
   if(name==='vale-verde'&&[1440,390].includes(w))for(const id of ['arquitetura','sistemas','arte','persistencia','demonstracao'])await p.locator('#'+id).screenshot({path:file(new URL('screens/chapter-'+id+'-'+w+'.png',root))});
  }
  assert.equal(errors.length,0,JSON.stringify({w,name,errors}));entry.pages[name]=d;await p.close();
 }result.viewports.push(entry);await c.close();console.log('passed',w,h);
}
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const c=await b.newContext({javaScriptEnabled:false,viewport:{width:w,height:h}});
 for(const [name,path] of pages){const p=await c.newPage();await p.goto(base+path,{waitUntil:'load'});const d={w,h,name,overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),words:(await p.locator('main').textContent()).split(/\s+/).length};assert(!d.overflow);
 if(name==='home'){await p.locator('#fazendinha .case-link').click();await p.waitForURL('**/portfolio/projects/vale-verde/');}else{assert.equal(await p.locator('.case-chapter').count(),9);await p.locator('.case-index a').first().click();assert(await p.evaluate(()=>!!location.hash));}
 if(name==='vale-verde'&&w===390)await p.screenshot({path:file(new URL('screens/vale-verde-390-no-js.jpg',root)),fullPage:true,type:'jpeg',quality:75});result.noJS.push(d);await p.close();}await c.close();
}
const c=await b.newContext({reducedMotion:'reduce'}),p=await c.newPage();await p.goto(base+'projects/vale-verde/');result.reducedMotion=await p.evaluate(()=>({scroll:getComputedStyle(document.documentElement).scrollBehavior,animated:[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'||s.transitionDuration.split(',').some(x=>parseFloat(x)>0)}).length}));assert.equal(result.reducedMotion.scroll,'auto');assert.equal(result.reducedMotion.animated,0);
result.internalLinks=[];const links=await p.locator('a[href]').evaluateAll(xs=>[...new Set(xs.map(a=>a.href.split('#')[0]).filter(x=>x.startsWith(location.origin)))]);for(const url of links){const r=await p.request.get(url);result.internalLinks.push({url,status:r.status()});assert.equal(r.status(),200,url);}
await b.close();await fs.writeFile(new URL('browser-checks.json',root),JSON.stringify(result,null,2));servers.forEach(s=>s.kill());console.log('browser checks passed');
