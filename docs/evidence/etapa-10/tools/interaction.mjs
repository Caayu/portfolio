import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
import {root,source} from './translate.mjs';
const require=createRequire(path.resolve('.audit-tools/package.json')),{chromium}=require('playwright');
const out=root+'/docs/evidence/etapa-10',baseline='.audit-tools/etapa10-before';
await fs.mkdir(baseline,{recursive:true});
execFileSync('git',['-C',root,'archive','--format=tar','--output=../.audit-tools/etapa10-before.tar','dc88123','index.html','style.css','app.js','malha.js','malha-core.js','favicon.svg','assets','lab']);
execFileSync('tar',['-xf','.audit-tools/etapa10-before.tar','-C',baseline]);
const servers=[spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',root,'5338','0'],{stdio:'ignore',windowsHide:true}),spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',baseline,'5339','0'],{stdio:'ignore',windowsHide:true})];
process.on('exit',()=>servers.forEach(s=>s.kill()));
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const base='http://localhost:5338/portfolio/',old='http://localhost:5339/portfolio/';
const result={date:new Date().toISOString(),canvas:[],controls:[],dynamic:[],svg:[],preservation:[]};
const settle=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const stamp=p=>p.locator('canvas').evaluate(c=>c.toDataURL());
try{
 // Runtime and binary sharing are checked against the approved source, not inferred.
 for(const f of ['malha-core.js','malha.js','case-study.css',...['vale-verde','cerne','material-studio','vendaguard'].map(x=>`projects/${x}/${x}.css`)]){
  assert.equal((await fs.readFile(root+'/'+f,'utf8')).replaceAll('\r\n','\n'),source(f).replaceAll('\r\n','\n'));result.preservation.push(f);
 }
 const binaries=execFileSync('git',['-C',root,'ls-tree','-r','--name-only','dc88123','assets'],{encoding:'utf8'}).trim().split('\n');
 for(const f of binaries){const a=execFileSync('git',['-C',root,'show','dc88123:'+f],{maxBuffer:32*1024*1024}),b=await fs.readFile(root+'/'+f);assert(a.equals(b),f);}result.binaryAssets=binaries.length;
 for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]])for(const lab of [false,true]){
  const slug=lab?'lab/toroidal-knot/':'',q=await browser.newPage({viewport:{width:w,height:h}});await q.goto(old+slug,{waitUntil:'networkidle'});
  for(const en of [false,true]){
   const p=await browser.newPage({viewport:{width:w,height:h}}),requests=[];p.on('request',r=>requests.push(r.url()));await p.goto(base+(en?'en/':'')+slug,{waitUntil:'networkidle'});
   if(!lab)assert(!requests.some(s=>s.includes('/lab/')),'lab must not load on home');
   for(const mode of lab?['curve','sections','wire','lit','print']:['wire','print']){
    for(const pg of [p,q]){await pg.locator(lab?`[name="stage"][value="${mode}"]`:`[data-mode="${mode}"]`).click();await pg.locator('canvas').focus();await pg.keyboard.press('Home');await settle(pg);}
    if(lab){const s=await p.locator('#lab-stage').textContent();assert(s.startsWith((en?{curve:'Centerline',sections:'Circular cross sections',wire:'Wireframe',lit:'Shaded surface',print:'Halftone'}:{curve:'Curva central',sections:'Seções circulares',wire:'Malha',lit:'Superfície iluminada',print:'Retícula'})[mode]),s);}
    for(let pose=0;pose<4;pose++){
     assert.equal(await stamp(p),await stamp(q),`${w} ${en} ${slug} ${mode} ${pose}`);result.canvas.push({w,en,lab,mode,pose,equal:true});
     for(const pg of [p,q]){await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowDown');await settle(pg);}
    }
   }
   if(lab){
    for(const [n,m] of [[24,6],[144,30],[96,18]]){await p.locator('#sections').fill(String(n));await p.locator('#sides').fill(String(m));await settle(p);const count=new Intl.NumberFormat(en?'en-US':'pt-BR').format(n*m);assert.equal(await p.locator('#mesh-count').textContent(),`${count} ${en?'vertices':'vértices'} / ${count} faces`);}
    for(const mode of ['wire','lit']){await p.locator(`[value="${mode}"]`).check();await settle(p);const before=await stamp(p);await p.locator('#normals').check();await settle(p);assert.notEqual(await stamp(p),before);await p.locator('#normals').uncheck();}
    for(const mode of ['curve','sections','print']){await p.locator(`[value="${mode}"]`).check();assert(await p.locator('#normals').isDisabled());}
    await p.locator('[value="curve"]').focus();await p.keyboard.press('ArrowDown');assert(await p.locator('[value="sections"]').isChecked());
    await p.locator('#sections').focus();await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#sections').inputValue(),'120');await p.keyboard.press('ArrowLeft');
    await p.locator('#lab-reset').click();await settle(p);const before=await stamp(p);await p.locator('canvas').focus();await p.keyboard.press('ArrowLeft');await settle(p);assert.notEqual(await stamp(p),before);await p.keyboard.press('Home');await settle(p);assert.equal(await stamp(p),before);
    result.controls.push({w,en,stages:5,sliders:2,normals:true,reset:true,keyboard:true});
   }
   // Switch languages by activating the real link, retaining a current anchor.
   const hash=lab?'#superficie':'#experiencia';await p.evaluate(hash=>{location.hash=hash},hash);await p.locator('.language-switch a:not([aria-current])').focus();await p.keyboard.press('Enter');await p.waitForLoadState('networkidle');assert.equal(new URL(p.url()).hash,hash);assert.equal(await p.locator('html').getAttribute('lang'),en?'pt-BR':'en-US');
   await p.close();
  }await q.close();
 }
 for(const en of [false,true])for(const fallback of [false,true]){
  const c=await browser.newContext({viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write']});
  if(fallback)await c.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('deliberate test failure');}}}));
  const p=await c.newPage();await p.goto(base+(en?'en/':''),{waitUntil:'networkidle'});const menu=p.locator('.nav-toggle');await menu.click();assert.equal(await menu.getAttribute('aria-label'),en?'Close navigation':'Fechar navegação');await p.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-label'),en?'Open navigation':'Abrir navegação');assert(await menu.evaluate(e=>e===document.activeElement));
  await p.locator('#copy-email').click();await p.waitForFunction(()=>document.querySelector('#copy-status').textContent.length>0);assert.equal(await p.locator('#copy-status').textContent(),en?(fallback?'Address selected for copying.':'Email copied.'):(fallback?'Endereço selecionado para copiar.':'E-mail copiado.'));if(!fallback)assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'henrycay@outlook.com');
  result.dynamic.push({en,fallback,menu:true,copy:true});await c.close();
 }
 for(const name of ['curve','tube','halftone'])for(const mobile of [false,true])for(const en of [false,true]){
  const file=`lab/toroidal-knot/${name}${mobile?'-mobile':''}.svg`,p=await browser.newPage();await p.goto(base+file+(en?'#en':''));
  const labels=await p.locator(en?'.en':'.pt').evaluateAll(es=>es.map(e=>({text:e.textContent,visible:getComputedStyle(e).display!=='none'})));assert(labels.length>0&&labels.every(l=>l.visible));assert(await p.locator(en?'.pt':'.en').evaluateAll(es=>es.every(e=>getComputedStyle(e).display==='none')));
  const original=source(file),current=await fs.readFile(root+'/'+file,'utf8');const geometry=s=>[...s.matchAll(/<(?:path|line|circle|rect|g)\b[^>]*>/g)].map(m=>m[0]);assert.deepEqual(geometry(current),geometry(original));
  const clip=await p.locator('svg').boundingBox();await p.screenshot({path:`${out}/screens/diagram-${name}${mobile?'-mobile':''}-${en?'en':'pt'}.png`,clip});result.svg.push({file,en,labels:labels.length,geometryEqual:true});await p.close();
 }
}finally{await fs.writeFile(out+'/interaction.json',JSON.stringify(result,null,2));await browser.close();servers.forEach(s=>s.kill());}
console.log('PASS',result.canvas.length,'canvas comparisons;',result.controls.length,'lab control cases;',result.dynamic.length,'dynamic message cases;',result.svg.length,'SVG variants');
