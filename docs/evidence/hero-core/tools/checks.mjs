// Run from workspace parent. Baseline archive: git archive HEAD before exploration.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
const require=createRequire(path.resolve('.audit-tools/package.json')),{chromium}=require('playwright');
const root='github-pages',out=root+'/docs/evidence/hero-core',base='http://localhost:5378/portfolio/',before='http://localhost:5379/portfolio/';
await fs.mkdir(out+'/screens',{recursive:true});
const servers=[[root,5378],['hero-baseline',5379]].map(([dir,port])=>spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',dir,String(port),'0'],{stdio:'ignore',windowsHide:true}));
process.on('exit',()=>servers.forEach(s=>s.kill()));
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const result={date:new Date().toISOString(),browser:browser.version(),baseline:'9be044cc5999868320df16de64c52951bde781bb',cases:[],interaction:[],preservation:[],performance:[]};
const settle=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const stamp=p=>p.locator('#mesh-canvas').evaluate(c=>c.toDataURL());
try {
 for(const en of [false,true]) for(const js of [true,false]) for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]) {
  const context=await browser.newContext({viewport:{width:w,height:h},javaScriptEnabled:js});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text());});
  p.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await p.goto(base+(en?'en/':''),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
  await p.locator('img').evaluateAll(async images=>Promise.all(images.map(i=>{i.loading='eager';return i.decode().catch(()=>{});})));
  assert.equal(await p.locator('canvas').isVisible(),js);
  assert.equal(await p.locator('.mesh-still').isVisible(),!js);
  assert.equal(await p.locator('.mesh-modes').isVisible(),js);
  const info=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,heroBottom:document.querySelector('.hero').getBoundingClientRect().bottom,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),
   missing:[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.hash.length>1&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash),
   controls:[...document.querySelectorAll('.core-study button,.core-study a,.core-study canvas')].filter(e=>e.getClientRects().length).map(e=>({label:e.textContent.trim()||e.ariaLabel,...e.getBoundingClientRect().toJSON()}))}));
  assert(!info.overflow,`overflow ${en} ${js} ${w}`);assert.deepEqual(info.broken,[]);assert.deepEqual(info.missing,[]);assert.deepEqual(errors,[]);
  assert(info.controls.every(c=>c.bottom<=info.heroBottom),`controls must fit inside hero ${en} ${js} ${w}`);
  for(let i=0;i<info.controls.length;i++)for(let j=i+1;j<info.controls.length;j++) {
   const a=info.controls[i],b=info.controls[j];assert(!(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1),`overlap ${a.label} ${b.label}`);
  }
  if(js) {
   await p.locator('canvas').focus();assert(await p.locator('canvas').evaluate(e=>e===document.activeElement&&getComputedStyle(e).outlineStyle!=='none'));
   for(const mode of ['print','exploded','compact','wire']) {
    await p.keyboard.press('Tab');const button=p.locator(`[data-mode="${mode}"]`);assert(await button.evaluate(e=>e===document.activeElement));
    await p.keyboard.press('Enter');await settle(p);assert.equal(await button.getAttribute('aria-pressed'),'true');
   }
   await p.locator('[data-mode="print"]').click();await settle(p);
  }
  await p.locator('.hero').screenshot({path:`${out}/screens/${en?'en':'pt'}-hero-${w}${js?'':'-nojs'}.png`});
  if(js) {
   const old=await context.newPage();await old.goto(before+(en?'en/':''),{waitUntil:'networkidle'});await old.evaluate(()=>document.fonts.ready);
   await old.locator('img').evaluateAll(async images=>Promise.all(images.map(i=>{i.loading='eager';return i.decode().catch(()=>{});})));
   // Compare DOM and element captures below the hero; absolute document Y may change.
   for(const selector of ['#projetos','#experiencia','#tecnologias','#contato','footer']) {
    assert.equal(await p.locator(selector).evaluate(e=>e.outerHTML),await old.locator(selector).evaluate(e=>e.outerHTML));
    const images=[];
    for(const page of [old,p]) {
     await page.mouse.move(0,0);await page.locator(':focus').evaluateAll(es=>es.forEach(e=>e.blur()));
     await page.locator(selector).locator('img').evaluateAll(async imgs=>Promise.all(imgs.map(i=>i.decode().catch(()=>{}))));
     // Isolate each unchanged section at the same document origin. This removes
     // fractional Y offsets from the taller caption and transient hover states.
     images.push(await page.locator(selector).screenshot({style:`html { scroll-behavior: auto !important; } main > :not(${selector}), body > header, body > footer:not(${selector}) { display: none !important; }`}));
    }
    const diff=await p.evaluate(async data=>{
     const imgs=await Promise.all(data.map(s=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src='data:image/png;base64,'+s;})));
     if(imgs[0].width!==imgs[1].width||imgs[0].height!==imgs[1].height)return {dimensions:false};
     const arrays=imgs.map(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,c.width,c.height).data;});
     let changed=0,total=0;for(let i=0;i<arrays[0].length;i+=4){let d=0;for(let k=0;k<3;k++)d+=Math.abs(arrays[0][i+k]-arrays[1][i+k]);if(d)changed++;total+=d;}
     return {dimensions:true,changedFraction:changed/(arrays[0].length/4),meanChannelError:total/(arrays[0].length/4*3)};
    },images.map(b=>b.toString('base64')));
    if(!diff.dimensions||diff.meanChannelError>=1)for(let i=0;i<2;i++)await fs.writeFile(out+`/screens/debug-${selector.slice(1)}-${w}-${i}.png`,images[i]);
    assert(diff.dimensions,`${selector} dimensions ${w}`);assert(diff.meanChannelError<1,`${selector} visual difference ${w}: ${JSON.stringify(diff)}`);
    result.preservation.push({language:en?'en':'pt',width:w,selector,dom:'identical',...diff});
   }
   await old.close();
  }
  result.cases.push({language:en?'en':'pt',js,width:w,height:h,overflow:false,errors,controls:'no overlaps',focus:js?'visible; keyboard tab order and Enter verified':'static fallback; interactive controls hidden'});
  console.log('viewport',en?'en':'pt',js?'JS':'no-JS',w,'PASS');
  await context.close();
 }
 for(const reduced of [false,true]) {
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:reduced?'reduce':'no-preference'}),p=await context.newPage();
  await p.addInitScript(()=>{window.rafCount=0;const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>{window.rafCount++;return raf(cb);};window.contextTypes=[];const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){window.contextTypes.push(type);return get.call(this,type,...args);};});
  await p.goto(base,{waitUntil:'networkidle'});const start=await stamp(p),canvas=p.locator('canvas');
  await canvas.focus();await p.keyboard.press('ArrowRight');await settle(p);assert.notEqual(await stamp(p),start);
  await p.keyboard.press('Home');await settle(p);assert.equal(await stamp(p),start);
  const b=await canvas.boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2+50,b.y+b.height/2+20,{steps:5});await p.mouse.up();await settle(p);assert.notEqual(await stamp(p),start);
  await p.locator('[data-mesh-reset]').click();await settle(p);assert.equal(await stamp(p),start);
  const modes=[];for(const mode of ['print','exploded','compact','wire']) {await p.locator(`[data-mode="${mode}"]`).click();await settle(p);modes.push(await stamp(p));}
  assert.equal(new Set(modes).size,4);
  await canvas.focus();await p.keyboard.press('Home');await settle(p);assert.equal(await stamp(p),modes[3],'reset retains selected mode');
  const count=await p.evaluate(()=>window.rafCount),idle=await stamp(p);await p.waitForTimeout(400);
  assert.equal(await p.evaluate(()=>window.rafCount),count);assert.equal(await stamp(p),idle);assert.deepEqual(await p.evaluate(()=>[...new Set(window.contextTypes)]),['2d']);
  result.interaction.push({reducedMotion:reduced,keyboard:'arrows/Home',mouse:'drag/reset',modes:'four distinct images; aria-pressed',idle:'no scheduled RAF or pixel changes over 400ms',contexts:'2d only'});
  const perf=await p.evaluate(async()=>{
   const {createCoreRenderer}=await import('./nucleo-core.js');const c=document.createElement('canvas');c.width=620;c.height=430;const r=createCoreRenderer(c),rows=[];
   for(const mode of ['print','exploded','compact','wire']) {const times=[];for(let i=0;i<65;i++){r.set(i*.045,.65,mode);const t=performance.now();r.draw();if(i>4)times.push(performance.now()-t);}times.sort((a,b)=>a-b);rows.push({mode,samples:times.length,medianMs:times[30],p95Ms:times[57],maxMs:times.at(-1)});}return rows;
  });
  result.performance.push({reducedMotion:reduced,viewport:'intrinsic 620x430; headless Chrome CPU',modes:perf});console.log('interaction/reduced-motion/benchmark',reduced,'PASS');await context.close();
 }
 { // Native emulated touch, horizontal drag respects the existing pan-y policy.
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await context.newPage();await p.goto(base,{waitUntil:'networkidle'});
  await p.locator('canvas').scrollIntoViewIfNeeded();const start=await stamp(p),b=await p.locator('canvas').boundingBox(),cdp=await context.newCDPSession(p),x=b.x+b.width*.45,y=b.y+b.height*.5;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*12,y}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await settle(p);assert.notEqual(await stamp(p),start);
  const after=await stamp(p);await p.locator('canvas').dispatchEvent('pointercancel',{pointerId:1});await p.locator('canvas').dispatchEvent('pointermove',{pointerId:1,isPrimary:true,clientX:x+150,clientY:y});await settle(p);assert.equal(await stamp(p),after);
  // A vertical gesture is released to browser scrolling.
  const scroll=await p.evaluate(()=>scrollY);const box=await p.locator('canvas').boundingBox(),tx=box.x+box.width*.5,ty=box.y+box.height*.8;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tx,y:ty}]});
  for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:tx,y:ty-i*14}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(200);assert(await p.evaluate(()=>scrollY)>scroll);
  result.interaction.push({touch:'CDP native touch horizontal drag changes canvas; vertical gesture scrolls page; pointercancel releases drag',policy:await p.locator('canvas').evaluate(c=>getComputedStyle(c).touchAction)});await context.close();
 }
 for(const failure of ['module-blocked','no-context']) {
  const context=await browser.newContext(),p=await context.newPage();
  if(failure==='module-blocked')await p.route('**/nucleo.js',r=>r.abort());
  else await p.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  await p.goto(base,{waitUntil:'networkidle'});assert(await p.locator('.mesh-still').isVisible());assert(!(await p.locator('.mesh-modes').isVisible()));assert(!(await p.locator('canvas').isVisible()));
  result.interaction.push({failure,fallback:'visible, controls hidden'});await context.close();
 }
 // Shared torus code and all lab/case-study sources stay byte-identical through Git normalization.
 const changed=execFileSync('git',['-C',root,'diff','--name-only','9be044c'],{encoding:'utf8'}).trim().split('\n');
 assert.deepEqual(changed.filter(f=>/^(lab\/|en\/lab\/|projects\/|en\/projects\/|malha|app\.js|i18n\.js)/.test(f)),[]);
 for(const en of [false,true]) {
  const pages=await Promise.all([base,before].map(async u=>{const p=await browser.newPage();await p.goto(u+(en?'en/':'')+'lab/toroidal-knot/',{waitUntil:'networkidle'});return p;}));
  assert.equal(await pages[0].locator('canvas').first().evaluate(c=>c.toDataURL()),await pages[1].locator('canvas').first().evaluate(c=>c.toDataURL()));
  await Promise.all(pages.map(p=>p.close()));
 }
 result.lab='PT/EN canvas identical to baseline; lab, shared torus files and all case studies unchanged';
 console.log('PASS',result.cases.length,'viewport/JS cases;',result.preservation.length,'section comparisons;',result.interaction.length,'interaction/fallback scenarios');
} finally {await fs.writeFile(out+'/checks.json',JSON.stringify(result,null,2)+'\n');await browser.close();servers.forEach(s=>s.kill());}
