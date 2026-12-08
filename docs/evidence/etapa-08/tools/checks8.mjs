import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import crypto from 'node:crypto';
const servers=[spawn(process.execPath,['.audit-tools/serve5.mjs','github-pages','5138','100'],{stdio:'ignore',windowsHide:true}),spawn(process.execPath,['.audit-tools/serve5.mjs','.audit-tools/etapa08-before','5139','100'],{stdio:'ignore',windowsHide:true})];
process.on('exit',()=>servers.forEach(s=>s.kill()));await new Promise(r=>setTimeout(r,600));
const out='github-pages/docs/evidence/etapa-08',base='http://localhost:5138/portfolio/',before='http://localhost:5139/portfolio/';await fs.mkdir(out+'/screens',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const pages=[['home',''],['material-studio','projects/material-studio/'],['vendaguard','projects/vendaguard/'],['agi-engine','projects/agi-engine/'],['vale-verde','projects/vale-verde/'],['cerne','projects/cerne/']].filter(([n])=>!process.env.ONLY||n===process.env.ONLY||process.env.ONLY==='new'&&['material-studio','vendaguard'].includes(n));
const result={date:new Date().toISOString(),browser:browser.version(),viewports:[],noJS:[],preservation:[],internalLinks:[],contrast:[]};
const links=new Set();
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});const entry={w,h,pages:{}};
 for(const [name,path] of pages){
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text())});p.on('requestfailed',r=>errors.push(r.url()));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+': '+r.url())});
  await p.goto(base+path,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.addStyleTag({content:'html {scroll-behavior:auto!important}'});
  for(const im of await p.locator('img').all()){if(await im.isVisible())await im.scrollIntoViewIfNeeded();await im.evaluate(i=>i.decode());}
  const d={errors,overflow:await p.evaluate(()=>({page:document.documentElement.scrollWidth>innerWidth,offenders:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.left< -1||r.right>innerWidth+1)}).map(e=>e.tagName+'.'+e.className).slice(0,20)}))};
  assert(!d.overflow.page,JSON.stringify({w,name,...d.overflow}));assert.equal(d.overflow.offenders.length,0,JSON.stringify({w,name,...d.overflow}));
  d.images=await p.locator('img').evaluateAll(xs=>xs.map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0,declared:!!(i.getAttribute('width')&&i.getAttribute('height'))})));assert(d.images.every(i=>i.loaded&&i.declared));
  for(const url of await p.locator('a[href]').evaluateAll(xs=>xs.map(a=>a.href.split('#')[0]).filter(x=>x.startsWith(location.origin))))links.add(url);
  d.anchors=await p.locator('a[href^="#"]').evaluateAll(xs=>xs.map(a=>({href:a.hash,exists:!!document.getElementById(a.hash.slice(1))})));assert(d.anchors.every(a=>a.exists));
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:out+`/screens/${name}-${w}x${h}.png`});
  if(['material-studio','vendaguard'].includes(name)){
   assert.equal(await p.locator('.case-chapter').count(),6);assert.equal(await p.locator('script,iframe,video').count(),0);
   assert.equal(await p.locator('h1').count(),1);d.metadata=await p.evaluate(()=>({title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href,og:document.querySelector('meta[property="og:url"]')?.content}));assert(d.metadata.canonical.endsWith('/portfolio/projects/'+name+'/'));assert.equal(d.metadata.canonical,d.metadata.og);
   await p.screenshot({path:out+`/screens/${name}-${w}x${h}-full.jpg`,fullPage:true,type:'jpeg',quality:76});
   if([1440,390].includes(w))for(const id of name==='material-studio'?['arquitetura','pipeline','inspecao','validacao']:['arquitetura','design','desempenho','qualidade'])await p.locator('#'+id).screenshot({path:out+`/screens/${name}-${id}-${w}.jpg`,type:'jpeg',quality:82});
   await p.goto(base+path,{waitUntil:'networkidle'});const count=await p.locator('a').count();d.keyboard={links:count,passed:0};
   for(let i=0;i<count;i++){await p.keyboard.press('Tab');const f=await p.evaluate(()=>({tag:document.activeElement.tagName,focus:document.activeElement.matches(':focus-visible'),outline:parseFloat(getComputedStyle(document.activeElement).outlineWidth)}));assert.equal(f.tag,'A');assert(f.focus&&f.outline>=2,JSON.stringify(f));d.keyboard.passed++;}
   await p.locator('.case-index a[href="#arquitetura"]').click();assert.equal(await p.evaluate(()=>location.hash),'#arquitetura');
   await p.emulateMedia({reducedMotion:'reduce'});d.reducedMotion=await p.evaluate(()=>({scroll:getComputedStyle(document.documentElement).scrollBehavior,animated:[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'||s.transitionDuration.split(',').some(x=>parseFloat(x)>0)}).length}));assert.equal(d.reducedMotion.animated,0);assert.equal(d.reducedMotion.scroll,'auto');
  }
  if(name==='home'){
   await p.locator('.plate-pair').screenshot({path:out+`/screens/home-pranchas-${w}.jpg`,type:'jpeg',quality:84});
   for(const slug of ['material-studio','vendaguard']){const a=p.locator(`#${slug} .case-link`);assert.equal(await a.count(),1);assert.equal(await p.locator(`#${slug} a[href="https://github.com/Caayu/${slug==='material-studio'?'agi-material-studio':'venda-guard'}"]`).count(),1);await a.focus();const f=await a.evaluate(e=>({focus:e.matches(':focus-visible'),width:parseFloat(getComputedStyle(e).outlineWidth)}));assert(f.focus&&f.width>=2);await p.keyboard.press('Enter');await p.waitForURL(`**/portfolio/projects/${slug}/`);await p.goBack({waitUntil:'networkidle'});}
  }
  if(['home','agi-engine','vale-verde','cerne'].includes(name)){
   const q=await context.newPage();await q.goto(before+path,{waitUntil:'networkidle'});await q.evaluate(()=>document.fonts.ready);const preserve={w,name,selectors:{}};
   for(const sel of name==='home'?['.topbar','.hero','#agi-engine','#fazendinha','#cerne','#experiencia','#tecnologias','#contato']:['main']){
    const dom=await Promise.all([p,q].map(pg=>pg.locator(sel).evaluate(e=>({html:e.outerHTML,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))));assert.deepEqual(dom[0],dom[1],sel+' '+w);preserve.selectors[sel]={identicalMarkup:true,identicalDimensions:true};
    if(['.topbar','.hero'].includes(sel)){const shots=await Promise.all([p,q].map(pg=>pg.locator(sel).screenshot({animations:'disabled'})));assert(shots[0].equals(shots[1]),'pixel preservation '+sel+' '+w);preserve.selectors[sel].identicalPixels=true;}
   }
   if(name==='home')for(const id of ['material-studio','vendaguard']){const a=await p.locator('#'+id).evaluate(e=>{const c=e.cloneNode(true);c.querySelector('.case-link').remove();return c.outerHTML});const b=await q.locator('#'+id).evaluate(e=>e.outerHTML);assert.equal(a.replace(/\s+/g,' '),b.replace(/\s+/g,' '));}
   result.preservation.push(preserve);await q.close();
  }
  assert.equal(errors.length,0,JSON.stringify({name,w,errors}));entry.pages[name]=d;await p.close();
 }
 result.viewports.push(entry);await context.close();console.log('passed viewport',w,h);
}
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const c=await browser.newContext({javaScriptEnabled:false,viewport:{width:w,height:h}});
 for(const [name,path] of pages){const p=await c.newPage();await p.goto(base+path,{waitUntil:'load'});const d={name,w,h,overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),words:(await p.locator('main').textContent()).trim().split(/\s+/).length};assert(!d.overflow);assert(d.words>300);
 if(name==='home'){for(const slug of ['material-studio','vendaguard']){await p.locator(`#${slug} .case-link`).click();await p.waitForURL(`**/portfolio/projects/${slug}/`);await p.goBack();}}else{await p.locator('.case-index a').first().click();assert(await p.evaluate(()=>!!location.hash));}
 if(['material-studio','vendaguard'].includes(name)&&w===390)await p.screenshot({path:out+`/screens/${name}-390-no-js.jpg`,type:'jpeg',quality:74,fullPage:true});result.noJS.push(d);await p.close();}
 await c.close();
}
const p=await browser.newPage();for(const url of links){const r=await p.request.get(url);result.internalLinks.push({url,status:r.status()});assert.equal(r.status(),200,url);}await browser.close();
const beforeHashes=JSON.parse(await fs.readFile(out+'/preservation-before.json','utf8'));const except=new Set(['index.html','docs/STATUS.md','docs/ROADMAP.md','docs/DESIGN_DIRECTION.md','docs/CONTENT_PENDING.md']);result.files={unchanged:[],changedAllowed:[]};for(const x of beforeHashes){const hash=crypto.createHash('sha256').update(await fs.readFile('github-pages/'+x.path)).digest('hex');if(except.has(x.path)){if(hash!==x.sha256)result.files.changedAllowed.push(x.path);}else{assert.equal(hash,x.sha256,x.path);result.files.unchanged.push(x.path);}}
await fs.writeFile(out+`/browser${process.env.ONLY?'-'+process.env.ONLY:''}-checks.json`,JSON.stringify(result,null,2));servers.forEach(s=>s.kill());console.log('all browser checks passed',result.files.unchanged.length,'files preserved');
