// Run from workspace parent. Directed Stage 11 checks; no repeat of Stage 10's matrix.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const require=createRequire(path.resolve('.audit-tools/package.json')), {chromium}=require('playwright');
const root='github-pages', out=root+'/docs/evidence/etapa-11',base='http://localhost:5368/portfolio/';
const sha='855e51c70fce67daea04c0d9e11c1b9f7a07c0b2';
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
  assert.equal(current.split('<section id="contato"')[0].replace('app.js?v=cv-11','app.js?v=i18n-10'),source.split('<section id="contato"')[0], 'all content preceding contact must be preserved');
  const p=await browser.newPage();await p.setContent(source.replace(/<script\b[\s\S]*?<\/script>/g,''));
  const jobs=await p.locator('#experiencia').evaluate(s=>[...s.querySelectorAll('article,.career-history > li')].map(e=>{
   const norm=s=>s.replace(/\s+/g,' ').trim();return {company:norm(e.querySelector('h3,h4').textContent),role:norm(e.querySelector('.career-role').textContent),period:norm(e.querySelector('.career-date').textContent).replace(' — ',' - '),start:e.querySelectorAll('time')[0].dateTime,end:e.querySelectorAll('time')[1].dateTime,paragraphs:[...e.querySelectorAll('.career-story > p,.career-pair > article > p:not([class]),.career-history > li > p:not([class])')].map(p=>norm(p.textContent))};
  }).sort((a,b)=>b.end.localeCompare(a.end)||b.start.localeCompare(a.start)));
  assert.deepEqual(jobs,data.locales[lang].experiences);await p.close();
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
   assert.deepEqual(info.mail,{text:data.email,href:'mailto:'+data.email});assert.equal(info.resources.length,3);
   assert.equal(info.resources.filter(r=>r.download).length,2);
   for(let i=0;i<info.boxes.length;i++)for(let j=i+1;j<info.boxes.length;j++){
    const a=info.boxes[i].r,b=info.boxes[j].r;assert(!(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1),'contact controls overlap');
   }
   assert.equal(await p.locator('#copy-email').isVisible(),js);
   for(const a of await p.locator('#contato a').all()) {
    await a.focus();assert(await a.evaluate(e=>e===document.activeElement&&getComputedStyle(e).outlineStyle!=='none'));
   }
   // Actual Tab sequence from the e-mail through all available contact controls.
   await p.locator('.email-line a').focus();
   const expected=js?['#copy-email','.contact-resources a:nth-child(1)','.contact-resources a:nth-child(2)','.contact-resources a:nth-child(3)']:['.contact-resources a:nth-child(1)','.contact-resources a:nth-child(2)','.contact-resources a:nth-child(3)'];
   for(const selector of expected){await p.keyboard.press('Tab');assert(await p.locator(selector).evaluate(e=>e===document.activeElement));}
   await p.locator('#contato h2').scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/screens/${en?'en':'pt'}-contact-${w}${js?'':'-nojs'}.png`});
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
 const allowed=new Set(['index.html','en/index.html','style.css','app.js','docs/STATUS.md','docs/ROADMAP.md','docs/CONTENT_PENDING.md']);
 // Git applies the repository's LF/CRLF clean filter to text and compares binary blobs exactly.
 const changed=execFileSync('git',['-C',root,'diff','--name-only',sha],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
 assert.deepEqual(changed.filter(f=>!allowed.has(f)),[],'existing files outside scope must be preserved');
 const preserved=files.filter(f=>!allowed.has(f));
 results.preservation={base:sha,unchangedFiles:preserved.length,comparison:'git diff with repository LF/CRLF normalization; binary assets byte-identical',unchangedOtherPages:preserved.filter(f=>f.endsWith('index.html')),heroAndPreviousHomeSections:'byte-identical HTML; app query version excluded',renderer:'unchanged',allowedExistingFiles:[...allowed]};
 assert.equal(results.preservation.unchangedOtherPages.length,12);
 console.log('PASS',results.cases.length,'home viewport/JS cases;',results.downloads.length,'keyboard downloads;',results.copy.length,'copy scenarios;',results.links.length,'local links;',preserved.length,'preserved files');
}finally{
 await fs.writeFile(out+'/checks.json',JSON.stringify(results,null,2)+'\n');await browser.close();server.kill();
}
