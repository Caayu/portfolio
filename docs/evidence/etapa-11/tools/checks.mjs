// Run from workspace parent. Directed Stage 11 checks; no repeat of Stage 10's matrix.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const require=createRequire(path.resolve('.audit-tools/package.json')), {chromium}=require('playwright');
const root='github-pages', out=root+'/docs/evidence/etapa-11/complemento',base='http://localhost:5368/portfolio/';
const sha='d7ebb7d96c8591cc4b64be5bd4f663b95b56d557';
const norm=s=>s.replace(/\s+/g,' ').trim();
const old=f=>execFileSync('git',['-C',root,'show',`${sha}:${f}`],{maxBuffer:32*1024*1024});
const data=JSON.parse(await fs.readFile(root+'/docs/cv/content.json','utf8'));
await fs.mkdir(out+'/screens',{recursive:true});
const server=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',root,'5368','0'],{stdio:'ignore',windowsHide:true});
process.on('exit',()=>server.kill());
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const preservationOnly=process.argv.includes('--preservation-only');
const results=preservationOnly?JSON.parse(await fs.readFile(out+'/checks.json','utf8')):{date:new Date().toISOString(),browser:browser.version(),cases:[],links:[],downloads:[],copy:[],sourceFacts:[],preservation:{}};
const links=new Set();
try {
 if(!preservationOnly) {
 for(const en of [false,true]) {
  const file=(en?'en/':'')+'index.html',lang=en?'en-US':'pt-BR';
  const source=old(file).toString('utf8'),current=await fs.readFile(root+'/'+file,'utf8');
  assert(!/oito anos|eight years/i.test(current));assert(current.includes(en?'over seven years':'mais de sete anos'));
  assert(current.includes(en?'Available for new opportunities':'Disponível para novas oportunidades'));
  assert(current.includes(data.linkedin));
  const p=await browser.newPage();await p.setContent(source.replace(/<script\b[\s\S]*?<\/script>/g,''));
  const jobs=await p.locator('#experiencia').evaluate(s=>[...s.querySelectorAll('article,.career-history > li')].map(e=>{
   const norm=s=>s.replace(/\s+/g,' ').trim();return {company:norm(e.querySelector('h3,h4').textContent),role:norm(e.querySelector('.career-role').textContent),period:norm(e.querySelector('.career-date').textContent).replace(' — ',' - '),start:e.querySelectorAll('time')[0].dateTime,end:e.querySelectorAll('time')[1].dateTime,paragraphs:[...e.querySelectorAll('.career-story > p,.career-pair > article > p:not([class]),.career-history > li > p:not([class])')].map(p=>norm(p.textContent))};
  }).sort((a,b)=>b.end.localeCompare(a.end)||b.start.localeCompare(a.start)));
  assert.deepEqual(jobs,data.locales[lang].experiences.map(({gameplayParagraph,...confirmed})=>confirmed));
  const stable=()=>{
   const hero=document.querySelector('.hero').cloneNode(true);
   hero.querySelector('.availability').textContent='';hero.querySelector('.summary p').textContent='';
   return {hero:hero.outerHTML,sections:['projetos','experiencia','tecnologias'].map(id=>document.getElementById(id).outerHTML)};
  };
  const baseline=await p.evaluate(stable);await p.setContent(current.replace(/<script\b[\s\S]*?<\/script>/g,''));
  assert.deepEqual(await p.evaluate(stable),baseline,'hero composition and other home sections preserved');await p.close();
  results.sourceFacts.push({language:lang,count:jobs.length,rolesDatesResponsibilities:'identical to approved home',order:'descending end date; overlaps unchanged'});
  for(const js of [true,false])for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]) {
   const c=await browser.newContext({viewport:{width:w,height:h},javaScriptEnabled:js});
   const p=await c.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text());});
   p.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
   await p.goto(base+(en?'en/':''),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
   await p.locator('img').evaluateAll(async images=>{await Promise.all(images.map(i=>{i.loading='eager';return i.decode().catch(()=>{});}));});
   const info=await p.evaluate(()=>({width:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),
    mail:{text:document.querySelector('.email-line a').textContent.trim(),href:document.querySelector('.email-line a').getAttribute('href')},
    anchors:[...document.querySelectorAll('a[href^="#"]')].map(a=>a.hash).filter(h=>h.length>1&&!document.getElementById(h.slice(1))),
    links:[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(u=>u.startsWith(location.origin+'/portfolio/')),
    resources:[...document.querySelectorAll('.contact-resources a')].map(a=>({href:a.getAttribute('href'),download:a.hasAttribute('download'),lang:a.lang})),
    boxes:[...document.querySelectorAll('.contact-info a,.contact-info button')].filter(e=>e.getClientRects().length).map(e=>({text:e.textContent.trim()||e.ariaLabel,r:e.getBoundingClientRect().toJSON()})),
   }));
   assert(info.width<=w,`overflow ${lang} ${w}`);assert.deepEqual(info.broken,[]);assert.deepEqual(info.anchors,[]);assert.deepEqual(errors,[]);
   assert.deepEqual(info.mail,{text:data.email,href:'mailto:'+data.email});assert.equal(info.resources.length,4);
   assert.equal(info.resources.filter(r=>r.download).length,2);
   assert(info.resources.filter(r=>r.download).every(r=>r.lang===lang));
   assert.equal(info.resources.at(-1).href,data.linkedin);
   for(let i=0;i<info.boxes.length;i++)for(let j=i+1;j<info.boxes.length;j++){
    const a=info.boxes[i].r,b=info.boxes[j].r;assert(!(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1),'contact controls overlap');
   }
   assert.equal(await p.locator('#copy-email').isVisible(),js);
   for(const a of await p.locator('#contato a').all()) {
    await a.focus();assert(await a.evaluate(e=>e===document.activeElement&&getComputedStyle(e).outlineStyle!=='none'));
   }
   // Actual Tab sequence from the e-mail through all available contact controls.
   await p.locator('.email-line a').focus();
   const expected=[...(js?['#copy-email']:[]),...[1,2,3,4].map(i=>`.contact-resources a:nth-child(${i})`)];
   for(const selector of expected){await p.keyboard.press('Tab');assert(await p.locator(selector).evaluate(e=>e===document.activeElement));}
   await p.locator('#contato h2').scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/screens/${en?'en':'pt'}-contact-${w}${js?'':'-nojs'}.png`});
   if(js)await p.locator('.hero').screenshot({path:`${out}/screens/${en?'en':'pt'}-hero-${w}.png`});
   for(const u of info.links)links.add(u);
   // Activate both download links using the keyboard, once per language and JS condition.
   if(w===390)for(const a of await p.locator('.contact-resources a[download]').all()) {
    await a.focus();const event=p.waitForEvent('download');await p.keyboard.press('Enter');const download=await event;
    const bytes=await fs.readFile(await download.path()),name=download.suggestedFilename();
    assert.deepEqual(bytes,await fs.readFile(root+'/assets/cv/'+name));results.downloads.push({language:lang,js,file:name,sha256:createHash('sha256').update(bytes).digest('hex'),keyboard:'PASS'});
   }
   results.cases.push({language:lang,js,width:w,height:h,overflow:false,errors,keyboard:'PASS',focus:'PASS',contactControls:'no overlaps',email:'consistent',noJs:js?'not applicable':'downloads and mailto available; copy hidden'});
   await c.close();
  }
  for(const fail of [false,true]) {
   const c=await browser.newContext(),p=await c.newPage();
   await p.addInitScript(fail=>{window.copiedValue=null;Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{if(fail)throw Error('denied');window.copiedValue=value;}}});},fail);
   await p.goto(base+(en?'en/':''),{waitUntil:'networkidle'});await p.locator('#copy-email').focus();await p.keyboard.press('Enter');
   await p.waitForFunction(()=>document.querySelector('#copy-status').textContent.length>0);
   const state=await p.evaluate(()=>({copied:window.copiedValue,selected:getSelection().toString(),status:document.querySelector('#copy-status').textContent}));
   if(fail){assert.equal(state.selected,data.email);assert.match(state.status,en?/selected/:/selecionado/);}else{assert.equal(state.copied,data.email);assert.match(state.status,en?/copied/:/copiado/);}
   results.copy.push({language:lang,clipboard:fail?'denied':'available',...state});await c.close();
  }
 }
 for(const u of links){const response=await fetch(u);assert.equal(response.status,200,u);results.links.push({url:u,status:200});}
 }
 const files=execFileSync('git',['-C',root,'ls-tree','-r','--name-only',sha],{encoding:'utf8'}).trim().split('\n');
 const allowed=new Set(['index.html','en/index.html','docs/STATUS.md','docs/ROADMAP.md','docs/CONTENT_PENDING.md','docs/cv/content.json','docs/cv/generate.py','docs/cv/README.md','docs/evidence/etapa-11/README.md','docs/evidence/etapa-11/CV_CONTENT_REVIEW.md',...['checks.mjs','validate_pdf.py','final.mjs','lighthouse.mjs'].map(f=>'docs/evidence/etapa-11/tools/'+f),'assets/cv/caio-henrique-pt-br.pdf','assets/cv/caio-henrique-en-us.pdf']);
 // Git applies the repository's LF/CRLF clean filter to text and compares binary blobs exactly.
 const changed=execFileSync('git',['-C',root,'diff','--name-only',sha],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
 assert.deepEqual(changed.filter(f=>files.includes(f)&&!allowed.has(f)),[],'existing files outside scope must be preserved');
 const preserved=files.filter(f=>!allowed.has(f));
 results.preservation={base:sha,unchangedFiles:preserved.length,comparison:'git diff with repository LF/CRLF normalization; binary assets byte-identical',unchangedOtherPages:preserved.filter(f=>f.endsWith('index.html')),heroAndPreviousHomeSections:'hero DOM unchanged except authorized summary/availability text; projects, experience and technologies identical',renderer:'unchanged; shared CSS and app.js also unchanged',allowedExistingFiles:[...allowed]};
 assert.equal(results.preservation.unchangedOtherPages.length,12);
 console.log('PASS',results.cases.length,'home viewport/JS cases;',results.downloads.length,'keyboard downloads;',results.copy.length,'copy scenarios;',results.links.length,'local links;',preserved.length,'preserved files');
}finally{
 await fs.writeFile(out+'/checks.json',JSON.stringify(results,null,2)+'\n');await browser.close();server.kill();
}
