import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve('github-pages');
const out = path.join(root,'docs/evidence');
await fs.mkdir(out,{recursive:true});
const url='https://caayu.github.io/portfolio/';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results={date:new Date().toISOString(),url,browser:browser.version(),screens:[],comparison:[]};
for(const file of ['index.html','style.css','app.js','malha.js']){
 const r=await fetch(url+file); const remote=Buffer.from(await r.arrayBuffer()); const local=await fs.readFile(path.join(root,file));
 const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
 results.comparison.push({file,status:r.status,identical:hash(remote)===hash(local),remoteSHA256:hash(remote),localSHA256:hash(local)});
}
for(const [width,height] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500});
 const page=await context.newPage(); const errors=[];const failed=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()}));
 await page.goto(url,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:path.join(out,`${width}x${height}.png`)});
 // Scroll through page so lazy images are present in full-page evidence.
 await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,50));}scrollTo(0,0);});
 await page.screenshot({path:path.join(out,`${width}x${height}-full.png`),fullPage:true});
 const layout=await page.evaluate(()=>({innerWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
  headings:[...document.querySelectorAll('h1,h2')].map(e=>({text:e.textContent.trim(),x:e.getBoundingClientRect().x,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})),
  images:[...document.images].map(i=>({src:i.getAttribute('src'),complete:i.complete,naturalWidth:i.naturalWidth})),
  resourceBytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0),
  resources:performance.getEntriesByType('resource').map(r=>({name:r.name,transferSize:r.transferSize,encodedBodySize:r.encodedBodySize,decodedBodySize:r.decodedBodySize})),
  canvasVisible:!document.querySelector('canvas').hidden, rail:{width:document.querySelector('.rail').clientWidth,scrollWidth:document.querySelector('.rail').scrollWidth}}));
 const tests={};
 await page.locator('[data-project="0"]').click();tests.dialogOpened=await page.locator('dialog').evaluate(d=>d.open);
 await page.keyboard.press('Escape');tests.dialogClosed=await page.locator('dialog').evaluate(d=>!d.open);
 tests.focusReturned=await page.locator('[data-project="0"]').evaluate(e=>document.activeElement===e);
 await page.locator('#next-project').click();await page.waitForTimeout(600);tests.carouselMoved=await page.locator('.rail').evaluate(e=>e.scrollLeft>0);
 await page.locator('[data-mode="wire"]').click();tests.wirePressed=await page.locator('[data-mode="wire"]').getAttribute('aria-pressed');
 await page.locator('canvas').focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Home');
 if(width<500){await page.locator('.nav-toggle').click();tests.menuExpanded=await page.locator('.nav-toggle').getAttribute('aria-expanded');await page.keyboard.press('Escape');tests.menuClosed=await page.locator('.nav-toggle').getAttribute('aria-expanded');}
 results.screens.push({width,height,errors,failed,layout,tests});await context.close();
}
const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const p=await nojs.newPage();await p.goto(url);results.noJS={projectLinks:await p.locator('noscript a').count(),mobileNavVisible:await p.locator('#site-nav').isVisible(),fallbackVisible:await p.locator('.mesh-still').isVisible()};
await browser.close();await fs.writeFile(path.join(out,'browser-audit.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({browser:results.browser,comparison:results.comparison,screens:results.screens.map(s=>({width:s.width,overflow:s.layout.scrollWidth>s.width,errors:s.errors,failed:s.failed,tests:s.tests})),noJS:results.noJS},null,2));
