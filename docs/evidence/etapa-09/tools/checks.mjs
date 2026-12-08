import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
const require=createRequire(path.resolve('.audit-tools/package.json')), {chromium}=require('playwright');
const root='github-pages',out=root+'/docs/evidence/etapa-09',base='http://localhost:5278/portfolio/';
const servers=[spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/serve.mjs',root,'5278','0'],{stdio:'ignore',windowsHide:true}),spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/serve.mjs','.audit-tools/etapa09-before','5279','0'],{stdio:'ignore',windowsHide:true})];
process.on('exit',()=>servers.forEach(s=>s.kill()));
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const result={date:new Date().toISOString(),browser:browser.version(),cases:[],noJS:[],fallback:[],dpr:[],preservation:[],links:[]};
const links=new Set(),shots=out+'/screens/';
const stamp=p=>p.locator('canvas').evaluate(c=>c.toDataURL());
const settle=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function loaded(p,url) {await p.goto(url,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';});}
try {
 for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]) {
  for(const [name,slug] of [['home',''],['lab','lab/toroidal-knot/']]) {
   console.log('checking',w,name);
   const c=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text())});p.on('requestfailed',r=>errors.push(r.url()));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+': '+r.url())});
   await loaded(p,base+slug);
   const canvas=p.locator('canvas');assert(await canvas.isVisible());
   for(const img of await p.locator('img').all())if(await img.isVisible()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());}
   const overflow=await p.evaluate(()=>({page:document.documentElement.scrollWidth>innerWidth,offenders:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.left < -1 || r.right>innerWidth+1)}).map(e=>e.tagName+'.'+e.className).slice(0,20)}));
   assert(!overflow.page&&overflow.offenders.length===0,JSON.stringify({w,name,overflow}));
   for(const url of await p.locator('a[href]').evaluateAll(xs=>xs.map(a=>a.href.split('#')[0]).filter(x=>x.startsWith(location.origin))))links.add(url);
   assert(await p.locator('a[href^="#"]').evaluateAll(xs=>xs.every(a=>!!document.getElementById(a.hash.slice(1)))));
   const initial=await stamp(p);await canvas.focus();await p.keyboard.press('ArrowRight');await settle(p);assert.notEqual(await stamp(p),initial);await p.keyboard.press('Home');await settle(p);assert.equal(await stamp(p),initial);
   assert(await canvas.evaluate(e=>e.matches(':focus-visible')&&parseFloat(getComputedStyle(e).outlineWidth)>=1));
   const box=await canvas.boundingBox();await p.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await p.mouse.down();await p.mouse.move(box.x+box.width*.7,box.y+box.height*.55,{steps:4});await p.mouse.up();await settle(p);assert.notEqual(await stamp(p),initial);
   await p.locator(name==='home'?'[data-mesh-reset]':'#lab-reset').click();await settle(p);assert.equal(await stamp(p),initial);
   // Deterministic cancellation guards, followed by an unrelated pointer movement.
   for(const type of ['pointercancel','lostpointercapture','pointerup']) {
    await canvas.scrollIntoViewIfNeeded();const cb=await canvas.boundingBox();
    await p.mouse.move(cb.x+cb.width*.5,cb.y+cb.height*.5);await p.mouse.down();
    await canvas.dispatchEvent(type,{pointerId:1,isPrimary:true});
    await p.mouse.move(cb.x+cb.width*.5+10,cb.y+cb.height*.5);await p.mouse.up();await settle(p);assert.equal(await stamp(p),initial,type);
   }
   if(w<500) {
    await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();const session=await c.newCDPSession(p);
    const touch=async(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:0}]});
    const x=b.x+b.width*.4,y=b.y+b.height*.45;
    await touch('touchStart',x,y);await touch('touchMove',x+60,y+2);await touch('touchEnd');await settle(p);assert.notEqual(await stamp(p),initial,'touch rotation');
    await p.locator(name==='home'?'[data-mesh-reset]':'#lab-reset').click();await settle(p);
    await canvas.scrollIntoViewIfNeeded();const b2=await canvas.boundingBox(),startScroll=await p.evaluate(()=>scrollY);
    await p.evaluate(()=>{window.cancelled=0;document.querySelector('canvas').addEventListener('pointercancel',()=>window.cancelled++);});
    const tx=b2.x+b2.width*.5,ty=b2.y+b2.height*.7;
    await touch('touchStart',tx,ty);for(let i=1;i<=5;i++)await touch('touchMove',tx,ty-i*15);await touch('touchEnd');await settle(p);
    assert(await p.evaluate(s=>scrollY>s&&window.cancelled>0,startScroll),'vertical mobile pan and pointercancel');await session.detach();
   }
   const modes={};
   for(const mode of name==='home'?['wire','print']:['curve','sections','wire','lit','print']) {
    if(name==='home')await p.locator(`[data-mode="${mode}"]`).click();else await p.locator(`[name="stage"][value="${mode}"]`).check();
    await settle(p);modes[mode]=(await stamp(p)).length;
    if(name==='lab'&&w===1440)await p.locator('.bench-figure').screenshot({path:shots+`lab-mode-${mode}.png`});
   }
   assert.equal(new Set(Object.values(modes)).size,Object.keys(modes).length);
   if(name==='lab') {
    for(const [n,m] of [[24,6],[144,30],[96,18]]) {
      await p.locator('#sections').fill(String(n));await p.locator('#sides').fill(String(m));await settle(p);
      assert.equal(await p.locator('#mesh-count').textContent(),`${new Intl.NumberFormat('pt-BR').format(n*m)} vértices / ${new Intl.NumberFormat('pt-BR').format(n*m)} faces`);
    }
    await p.locator('[value="lit"]').check();await settle(p);const plain=await stamp(p);await p.locator('#normals').check();await settle(p);assert.notEqual(await stamp(p),plain);await p.locator('#normals').uncheck();await p.locator('[value="print"]').check();
    await p.locator('[value="curve"]').focus();await p.keyboard.press('ArrowDown');await settle(p);assert(await p.locator('[value="sections"]').isChecked());
    await p.locator('#sections').focus();await p.keyboard.press('ArrowRight');await settle(p);assert.equal(await p.locator('#sections').inputValue(),'120');await p.keyboard.press('ArrowLeft');
    await p.locator('[value="print"]').check();
    assert.equal(await p.locator('.case-chapter').count(),6);assert.equal(await p.locator('picture').count(),3);
    await p.locator('#superficie').screenshot({path:shots+`lab-superficie-${w}.jpg`,type:'jpeg',quality:85});
   } else {
    const q=await c.newPage();await loaded(q,'http://localhost:5279/portfolio/');
    // Pixel equality of original canvas in BOTH modes, initial plus three deterministic poses.
    const equal=[];
    for(const mode of ['print','wire']) {
      for(const pg of [p,q]) {await pg.locator(`[data-mode="${mode}"]`).click();await pg.locator('canvas').focus();await pg.keyboard.press('Home');await settle(pg);}
      for(let i=0;i<4;i++) {
        assert.equal(await stamp(p),await stamp(q),`canvas ${w} ${mode} ${i}`);equal.push({mode,pose:i});
        for(const pg of [p,q]) {await pg.locator('canvas').focus();await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowDown');await settle(pg);}
      }
    }
    for(const pg of [p,q]) {await pg.locator('[data-mode="print"]').click();await pg.locator('canvas').focus();await pg.keyboard.press('Home');await settle(pg);await pg.locator('canvas').blur();await pg.evaluate(()=>scrollTo(0,0));}
    const dims=await Promise.all([p,q].map(pg=>pg.locator('.hero').evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,y:r.y};})));assert.deepEqual(dims[0],dims[1],'hero dimensions');
    const canvasDims=await Promise.all([p,q].map(pg=>pg.locator('canvas').evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})));assert.deepEqual(canvasDims[0],canvasDims[1]);
    result.preservation.push({w,equalCanvasPixels:equal,heroGeometryEqual:true,canvasGeometryEqual:true});await q.close();
   }
   await p.emulateMedia({reducedMotion:'reduce'});
   const frame=await stamp(p);await p.waitForTimeout(250);assert.equal(await stamp(p),frame,'idle canvas');
   assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
   await p.locator('canvas').focus();await p.keyboard.press('Home');await settle(p);await p.locator('canvas').blur();await p.evaluate(()=>scrollTo(0,0));
   await p.screenshot({path:shots+`${name}-${w}.png`});
   if(name==='home')await p.locator('.hero').screenshot({path:shots+`hero-after-${w}.png`});
   else await p.screenshot({path:shots+`lab-full-${w}.jpg`,fullPage:true,type:'jpeg',quality:80});
   assert.equal(errors.length,0,JSON.stringify({w,name,errors}));result.cases.push({w,h,name,errors,overflow,modes,keyboard:true,mouse:true,touch:w<500,reducedMotion:true,cancellation:true,idle:true});await c.close();
   console.log('noJS',w,name);
   const nojs=await browser.newContext({viewport:{width:w,height:h},javaScriptEnabled:false});const np=await nojs.newPage();await loaded(np,base+slug);
   assert(await np.locator(name==='home'?'.mesh-still':'.lab-still').isVisible());assert(await np.locator('canvas').isHidden());
   assert.equal(await np.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   if(name==='lab') {assert.equal(await np.locator('.case-chapter').count(),6);assert.equal(await np.locator('.equation').count(),7);await np.screenshot({path:shots+`lab-nojs-${w}.jpg`,fullPage:true,type:'jpeg',quality:78});}
   result.noJS.push({w,name,staticContent:true,fallback:true,overflow:false});await nojs.close();
  }
 }
 // DPR has no effect on intrinsic resolution; sample desktop and mobile separately.
 for(const dpr of [1,2,3])for(const width of [1440,390]) {
  const p=await browser.newPage({viewport:{width,height:width===390?844:900},deviceScaleFactor:dpr});await loaded(p,base);
  const dimensions=await p.locator('canvas').evaluate(c=>({width:c.width,height:c.height,css:c.getBoundingClientRect().width,dpr:devicePixelRatio,pixels:c.toDataURL()}));
  await p.locator('.mesh-stage').screenshot({path:shots+`dpr-${dpr}-${width}.png`});
  result.dpr.push({...dimensions,pixels:undefined,displayWidth:width,pixelHash:require('node:crypto').createHash('sha256').update(dimensions.pixels).digest('hex')});await p.close();
 }
 for(const slug of ['', 'lab/toroidal-knot/'])for(const failure of ['module','context']) {
  const p=await browser.newPage();if(failure==='module')await p.route('**/malha-core.js',r=>r.abort());else await p.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  await loaded(p,base+slug);assert(await p.locator(slug?'.lab-still':'.mesh-still').isVisible());assert(await p.locator('canvas').isHidden());result.fallback.push({slug,failure,visible:true});await p.close();
 }
 const lp=await browser.newPage();for(const url of links){const response=await lp.request.get(url);assert.equal(response.status(),200,url);result.links.push({url,status:response.status()});}await lp.close();
 const changes=execFileSync('git',['-C',root,'diff','--name-only','072e95c'],{encoding:'utf8'}).trim().split('\n');assert(changes.every(p=>!p.startsWith('projects/')&&p!=='case-study.css'));result.preservedStudies=true;
 await fs.writeFile(out+'/browser-checks.json',JSON.stringify(result,null,2));console.log('PASS',result.cases.length,'JS cases,',result.noJS.length,'no-JS cases,',result.preservation.length,'pixel comparisons,',result.links.length,'links');
} catch(e) {await fs.writeFile(out+'/browser-partial.json',JSON.stringify(result,null,2));throw e;} finally {await browser.close();servers.forEach(s=>s.kill());}
