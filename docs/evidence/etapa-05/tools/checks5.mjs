import { chromium } from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const root=new URL('../github-pages/docs/evidence/etapa-05/',import.meta.url),base='http://localhost:5132/portfolio/';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const caseOnly=process.argv.includes('--case-only');
const targets=[['home',base],['case',base+'projects/agi-engine/']].filter(x=>!caseOnly||x[0]==='case');
const result={date:new Date().toISOString(),browser:b.version(),base,viewports:[],noJS:[]};
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
 const entry={w,h,pages:{}};
 for(const [name,url] of targets){
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())});p.on('requestfailed',r=>errors.push(r.url()));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+': '+r.url())});
  await p.goto(url,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.addStyleTag({content:'html { scroll-behavior: auto !important; }'});
  for(const i of await p.locator('img').all()){if(await i.isVisible())await i.scrollIntoViewIfNeeded();await i.evaluate(i=>i.decode());}
  const d={errors};d.overflow=await p.evaluate(()=>({page:document.documentElement.scrollWidth>innerWidth,offenders:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.left< -1||r.right>innerWidth+1)}).map(e=>e.tagName+'.'+(e.className?.baseVal??e.className)).slice(0,20)}));
  assert.equal(d.overflow.page,false,JSON.stringify({w,name,...d.overflow}));assert.equal(d.overflow.offenders.length,0,JSON.stringify({w,name,...d.overflow}));
  d.images=await p.locator('img').evaluateAll(xs=>xs.map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0,width:i.width,height:i.height,declared:!!(i.getAttribute('width')&&i.getAttribute('height'))})));assert(d.images.every(i=>i.loaded&&i.declared));
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:new URL(`screens/${name}-${w}x${h}.png`,root).pathname.replace(/^\/(.:)/,'$1')});
  await p.screenshot({path:new URL(`screens/${name}-${w}x${h}-full.jpg`,root).pathname.replace(/^\/(.:)/,'$1'),fullPage:true,type:'jpeg',quality:75});
  d.keyboard=[];await p.goto(url,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
  if(name==='case'){
   const links=await p.locator('a').count();
   for(let i=0;i<links;i++){await p.keyboard.press('Tab');const f=await p.evaluate(()=>({tag:document.activeElement.tagName,href:document.activeElement.getAttribute('href'),visible:document.activeElement.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineWidth}));d.keyboard.push(f);assert.equal(f.tag,'A');assert(f.visible);assert(parseFloat(f.outline)>=2);}
   d.chapters=await p.locator('article section.case-chapter').count();assert.equal(d.chapters,9);
   d.anchors=await p.locator('a[href^="#"]').evaluateAll(xs=>xs.map(a=>({href:a.getAttribute('href'),exists:!!document.getElementById(a.hash.slice(1))})));assert(d.anchors.every(x=>x.exists));
   await p.locator('.case-index a[href="#rendering"]').click();d.indexNavigation=await p.evaluate(()=>({hash:location.hash,top:document.getElementById('rendering').getBoundingClientRect().top}));assert.equal(d.indexNavigation.hash,'#rendering');assert(d.indexNavigation.top>=0&&d.indexNavigation.top<h);
   for(const [label,sel] of [['architecture','.case-architecture'],['pipeline','.case-pipeline'],['performance','#performance'],['demo','#demonstracao']]){await p.locator(sel).screenshot({path:new URL(`screens/case-${w}x${h}-${label}.png`,root).pathname.replace(/^\/(.:)/,'$1')});}
  }else{
   assert.equal(await p.locator('#agi-engine a[href="projects/agi-engine/"]').count(),1);assert.equal(await p.locator('#agi-engine a[href="https://github.com/Caayu/agi-engine"]').count(),1);
   await p.locator('#agi-engine').screenshot({path:new URL(`screens/home-${w}x${h}-agi.png`,root).pathname.replace(/^\/(.:)/,'$1')});
   await p.locator('.case-link').focus();await p.keyboard.press('Enter');await p.waitForURL('**/portfolio/projects/agi-engine/');assert(p.url().endsWith('/portfolio/projects/agi-engine/'));await p.goBack({waitUntil:'networkidle'});
   const q=await c.newPage();await q.goto('http://localhost:5131/portfolio/',{waitUntil:'networkidle'});await q.evaluate(()=>document.fonts.ready);await q.addStyleTag({content:'html { scroll-behavior: auto !important; }'});
   d.preservation={};
   for(const selector of ['.topbar','.hero','#experiencia','#tecnologias','#contato','.plate-farm','.plate-cerne','.plate-pair']){
    for(const pg of [p,q])for(const im of await pg.locator(selector+' img').all()){if(await im.isVisible())await im.scrollIntoViewIfNeeded();await im.evaluate(i=>i.decode());}
    const geometry=await Promise.all([p,q].map(pg=>pg.locator(selector).evaluate(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})))); assert(Math.abs(geometry[0].height-geometry[1].height)<.01,JSON.stringify({selector,geometry})); for(const pg of [p,q])await pg.locator(selector).evaluate(e=>{const y=e.getBoundingClientRect().top+scrollY;e.style.transform='translateY('+(-(y%1))+'px)';}); const a=await p.locator(selector).screenshot({animations:'disabled'}),z=await q.locator(selector).screenshot({animations:'disabled'});
    const diff=await p.evaluate(async data=>{const ims=await Promise.all(data.map(src=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i);i.src=src})));if(ims[0].width!==ims[1].width||ims[0].height!==ims[1].height)return {sameDimensions:false};const px=ims.map(im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);return ctx.getImageData(0,0,im.width,im.height).data});let changed=0,maxDelta=0;for(let k=0;k<px[0].length;k+=4){let delta=0;for(let j=0;j<4;j++)delta=Math.max(delta,Math.abs(px[0][k+j]-px[1][k+j]));if(delta)changed++;maxDelta=Math.max(maxDelta,delta)}return {sameDimensions:true,changedPixels:changed,totalPixels:ims[0].width*ims[0].height,maxDelta};},[a,z].map(x=>'data:image/png;base64,'+x.toString('base64')));
    for(const pg of [p,q])await pg.locator(selector).evaluate(e=>e.style.removeProperty('transform')); d.preservation[selector]={...diff,geometry,normalizedToWholePixelY:true};const markup=await Promise.all([p,q].map(pg=>pg.locator(selector).evaluate(e=>e.outerHTML)));assert.equal(markup[0],markup[1],selector+' markup');d.preservation[selector].identicalMarkup=true;if(['.topbar','.hero'].includes(selector)){assert(diff.sameDimensions,selector);assert(diff.changedPixels/diff.totalPixels<.0001,JSON.stringify({selector,diff}));}
   }await q.close();
   await p.locator('#mesh-canvas').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Home');await p.getByRole('button',{name:'Malha',exact:true}).click();d.mesh=await p.getByRole('button',{name:'Malha',exact:true}).getAttribute('aria-pressed');assert.equal(d.mesh,'true');
   if(w<500){await p.locator('.nav-toggle').click();await p.getByRole('navigation').getByRole('link',{name:'Experiência',exact:true}).click();assert.equal(await p.evaluate(()=>location.hash),'#experiencia');}
  }
  assert.equal(errors.length,0,JSON.stringify(errors));entry.pages[name]=d;await p.close();
 }
 result.viewports.push(entry);await c.close();console.log('passed',w,h);
}
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const c=await b.newContext({javaScriptEnabled:false,viewport:{width:w,height:h}});
 for(const [name,url] of targets){
  const p=await c.newPage();await p.goto(url,{waitUntil:'load'});for(const im of await p.locator('img').all())if(await im.isVisible())await im.scrollIntoViewIfNeeded();
  const text=await p.locator('main').textContent();const d={w,name,overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),images:await p.locator('img').count(),words:text.split(/\s+/).length};assert.equal(d.overflow,false);
  if(name==='case'){assert.equal(await p.locator('.case-chapter').count(),9);await p.locator('a[href="#fisica"]').first().click();assert.equal(await p.evaluate(()=>location.hash),'#fisica');}else{assert(text.includes('Nkey'));await p.locator('.case-link').click();await p.waitForURL('**/portfolio/projects/agi-engine/');assert(p.url().endsWith('/portfolio/projects/agi-engine/'));}
  if(name==='case'&&[1440,390].includes(w))await p.screenshot({path:new URL(`screens/case-${w}x${h}-no-js.jpg`,root).pathname.replace(/^\/(.:)/,'$1'),fullPage:true,type:'jpeg',quality:75});result.noJS.push(d);await p.close();
 }await c.close();
}
const c=await b.newContext({reducedMotion:'reduce'}),p=await c.newPage();await p.goto(base+'projects/agi-engine/');result.reducedMotion=await p.evaluate(()=>({scroll:getComputedStyle(document.documentElement).scrollBehavior,animated:[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'||s.transitionDuration.split(',').some(x=>parseFloat(x)>0)}).length}));assert.equal(result.reducedMotion.scroll,'auto');assert.equal(result.reducedMotion.animated,0);
result.internalLinks=[];const links=await p.locator('a[href]').evaluateAll(as=>[...new Set(as.map(a=>a.href.split('#')[0]).filter(u=>u.startsWith(location.origin)))]);for(const url of links){const r=await p.request.get(url);result.internalLinks.push({url,status:r.status()});assert.equal(r.status(),200,url)}
await b.close();await fs.writeFile(new URL(caseOnly?'browser-checks-case-final.json':'browser-checks.json',root),JSON.stringify(result,null,2));console.log('all browser checks passed');
