import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {createRequire} from 'node:module';import {spawn} from 'node:child_process';
const require=createRequire(path.resolve('.audit-tools/package.json')), {chromium}=require('playwright');
const out='github-pages/docs/evidence/etapa-09',base='http://localhost:5308/portfolio/';
const server=spawn(process.execPath,[out+'/tools/serve.mjs','github-pages','5308','0'],{stdio:'ignore',windowsHide:true});process.on('exit',()=>server.kill());
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
try {
 for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]) {
  const p=await browser.newPage({viewport:{width:w,height:h}}),requests=[];p.on('request',r=>requests.push(r.url()));
  await p.addInitScript(()=>{window.rafCount=0;const native=requestAnimationFrame;window.requestAnimationFrame=callback=>{window.rafCount++;return native(callback);};});
  await p.goto(base,{waitUntil:'networkidle'});assert(!requests.some(url=>url.includes('/lab/')),'no lab runtime on home');
  const before=await p.evaluate(()=>window.rafCount);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>window.rafCount),before);
  await p.locator('canvas').evaluate(c=>{for(let i=0;i<8;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));});
  await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>window.rafCount),before+1,'8 updates coalesced into 1 RAF');
  await p.locator('canvas').focus();const homeFocus=[];
  for(let i=0;i<4;i++){await p.keyboard.press('Tab');homeFocus.push(await p.evaluate(()=>({tag:document.activeElement.tagName,mode:document.activeElement.dataset.mode,reset:document.activeElement.hasAttribute('data-mesh-reset'),href:document.activeElement.getAttribute('href'),focus:document.activeElement.matches(':focus-visible')})));}
  assert.deepEqual(homeFocus.map(x=>x.mode||x.href||(x.reset?'reset':'')),['print','wire','lab/toroidal-knot/','reset']);assert(homeFocus.every(x=>x.focus));
  await p.keyboard.press('Shift+Tab');await p.keyboard.press('Enter');await p.waitForURL('**/lab/toroidal-knot/');await p.evaluate(()=>document.fonts.ready);
  await p.locator('[value="lit"]').check();await p.locator('canvas').focus();const labFocus=[];
  for(let i=0;i<5;i++){await p.keyboard.press('Tab');labFocus.push(await p.evaluate(()=>({id:document.activeElement.id,value:document.activeElement.value,focus:document.activeElement.matches(':focus-visible')})));}
  assert.equal(labFocus[0].value,'lit');assert.deepEqual(labFocus.slice(1).map(x=>x.id),['sections','sides','normals','lab-reset']);assert(labFocus.every(x=>x.focus));
  // Full-section screenshots do not necessarily scroll near lazy images: decode first.
  await p.locator('img').evaluateAll(xs=>Promise.all(xs.map(i=>{i.loading='eager';return i.decode();})));
  await p.locator('[value="print"]').check();await p.locator('#bancada').screenshot({path:out+`/screens/lab-bench-${w}.jpg`,type:'jpeg',quality:85});
  await p.locator('#superficie').screenshot({path:out+`/screens/lab-superficie-${w}.jpg`,type:'jpeg',quality:85});
  if(w===320)await p.locator('#reticula').screenshot({path:out+'/screens/lab-reticula-320.jpg',type:'jpeg',quality:85});
  await p.screenshot({path:out+`/screens/lab-full-${w}.jpg`,fullPage:true,type:'jpeg',quality:80});
  const nojs=await browser.newPage({viewport:{width:w,height:h},javaScriptEnabled:false});await nojs.goto(base+'lab/toroidal-knot/',{waitUntil:'networkidle'});await nojs.evaluate(()=>document.fonts.ready);
  await nojs.locator('img').evaluateAll(xs=>Promise.all(xs.map(i=>{i.loading='eager';return i.decode();})));
  await nojs.screenshot({path:out+`/screens/lab-nojs-${w}.jpg`,fullPage:true,type:'jpeg',quality:78});await nojs.close();
  results.push({w,h,idle:true,coalesced:8,rafs:1,noLabOnHome:true,homeFocus,labFocus});await p.close();
 }
 await fs.writeFile(out+'/interaction-checks.json',JSON.stringify({date:new Date().toISOString(),results},null,2));console.log('PASS tab order, focus, link activation, idle and RAF coalescing in five viewports');
}finally{await browser.close();server.kill();}
