import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {pages,normalizedCode} from './translate.mjs';
const require=createRequire(path.resolve('.audit-tools/package.json')), {chromium}=require('playwright');
const out='github-pages/docs/evidence/etapa-10', base='http://localhost:5328/portfolio/';
const targets=process.argv.slice(2).length?process.argv.slice(2):pages;
await fs.mkdir(out+'/screens',{recursive:true});
const server=spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/serve.mjs','github-pages','5328','0'],{stdio:'ignore',windowsHide:true});
process.on('exit',()=>server.kill());
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const result={date:new Date().toISOString(),browser:browser.version(),cases:[],links:[],parity:[]};
const links=new Set();
try {
 for(const file of targets)for(const en of process.env.I18N_EN_ONLY?[true]:[false,true])for(const js of [true,false])for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]) {
  const url=base+(en?'en/':'')+file.replace(/index.html$/,'');
  const c=await browser.newContext({viewport:{width:w,height:h},javaScriptEnabled:js}),p=await c.newPage();const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text());});
  p.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await p.goto(url,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
  await p.locator('img').evaluateAll(async images=>{await Promise.all(images.map(i=>{i.loading='eager';return i.decode().catch(()=>{});}));});
  const info=await p.evaluate(()=>({
   width:document.documentElement.scrollWidth,viewport:innerWidth,lang:document.documentElement.lang,
   broken:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src),
   selector:[...document.querySelectorAll('.language-switch a')].map(a=>({href:a.href,current:a.getAttribute('aria-current'),lang:a.lang})),
   canonical:document.querySelector('[rel="canonical"]').href,
   alternates:[...document.querySelectorAll('link[hreflang]')].map(a=>({lang:a.hreflang,href:a.href})),
   metadata:['title','meta[name="description"]','meta[property="og:title"]','meta[property="og:description"]','meta[property="og:locale"]','meta[property="og:url"]'].every(s=>!!document.querySelector(s)),
   anchors:[...document.querySelectorAll('a[href^="#"]')].map(a=>a.hash).filter(hash=>hash.length>1&&!document.getElementById(decodeURIComponent(hash.slice(1)))),
   links:[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin+'/portfolio/'))
  }));
  const overlaps=await p.locator('.nav-layout').evaluateAll(rows=>rows.flatMap(row=>{
   const boxes=[...row.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>({name:e.className||e.id,r:e.getBoundingClientRect()}));const pairs=[];
   for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left)>1&&Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top)>1)pairs.push([a.name,b.name]);}return pairs;
  }));assert.deepEqual(overlaps,[],`header overlap ${url} ${w} ${js}`);
  assert(info.width<=w,`overflow ${url} ${w}: ${info.width}`);assert.deepEqual(errors,[],url);assert.deepEqual(info.broken,[],url);assert.deepEqual(info.anchors,[],url);
  assert.equal(info.lang,en?'en-US':'pt-BR');assert(info.metadata);assert.equal(info.selector.length,2);assert.equal(info.selector.filter(a=>a.current==='page').length,1);
  assert.equal(info.canonical,url.replace(base,'https://caayu.github.io/portfolio/'));assert.equal(info.alternates.length,3);
  for(const lang of ['pt-BR','en-US','x-default'])assert.equal(info.alternates.find(a=>a.lang===lang).href,'https://caayu.github.io/portfolio/'+(lang==='en-US'?'en/':'')+file.replace(/index.html$/,''));
  info.links.forEach(l=>links.add(l));
  // Actual keyboard focus and activation, including with JavaScript disabled.
  await p.keyboard.press('Tab');assert(await p.locator('.skip').evaluate(e=>e===document.activeElement));
  const other=p.locator('.language-switch a:not([aria-current])');await other.focus();assert(await other.evaluate(e=>e===document.activeElement&&getComputedStyle(e).outlineStyle!=='none'));
  await p.screenshot({path:`${out}/screens/${en?'en':'pt'}-${file==='index.html'?'home':file.split('/').at(-2)}-${w}${js?'':'-nojs'}.jpg`,fullPage:js,quality:55});
  await other.focus();await p.keyboard.press('Enter');await p.waitForLoadState('networkidle');assert.equal(await p.locator('html').getAttribute('lang'),en?'pt-BR':'en-US');
  result.cases.push({file,en,js,w,h,overflow:false,errors,images:'PASS',anchors:'PASS',metadata:'PASS',keyboard:'PASS'});
  await c.close();
 }
 for(const link of links) {
  if(targets.length<7&&link.includes('/en/')&&!targets.some(f=>new URL(link).pathname.endsWith('/en/'+f.replace(/index.html$/,''))))continue;
  const u=new URL(link),response=await fetch(u.origin+u.pathname);assert.equal(response.status,200,link);
  if(u.hash){const html=await response.text(),id=decodeURIComponent(u.hash.slice(1));
   if(u.pathname.endsWith('.md'))assert([...html.matchAll(/^#+ (.+)$/gm)].some(m=>m[1].toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-')===id),link);
   else assert(html.includes(`id="${id}"`),link);
  }
  result.links.push({url:link,status:response.status});
 }
 for(const file of targets){
  const shapes=[];
  for(const en of [false,true]){const p=await browser.newPage();await p.goto(base+(en?'en/':'')+file);shapes.push(await p.evaluate(()=>({tags:[...document.body.querySelectorAll('*')].map(e=>e.tagName),ids:[...document.body.querySelectorAll('[id]')].map(e=>e.id),code:[...document.querySelectorAll('code')].map(e=>e.textContent)})));await p.close();}
  shapes.forEach(shape=>{shape.code=shape.code.map(normalizedCode);});
  assert.deepEqual(shapes[0],shapes[1],`structure ${file}`);result.parity.push({file,result:'PASS'});
 }
}finally{await fs.writeFile(out+`/checks-${process.env.I18N_EN_ONLY?'editorial':targets.length===7?'final':targets.map(f=>f==='index.html'?'home':f.split('/').at(-2)).join('-')}.json`,JSON.stringify(result,null,2));await browser.close();server.kill();}
console.log('PASS',result.cases.length,'viewport/JS cases;',result.links.length,'links;',result.parity.length,'page pairs');
