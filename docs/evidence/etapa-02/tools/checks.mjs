import { chromium } from 'playwright';
const base=process.argv[2];const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const out={screens:[]};
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())});
 await p.goto(base,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 const t={};
 // Ordem de foco por teclado a partir do início
 const focus=[];for(let i=0;i<9;i++){await p.keyboard.press('Tab');focus.push(await p.evaluate(()=>{const e=document.activeElement;return (e.textContent||e.getAttribute('aria-label')||e.tagName).trim().replace(/\s+/g,' ').slice(0,24)+(e.matches(':focus-visible')?'':'(!fv)')}));}
 t.focusOrder=focus;
 t.canvasVisible=await p.locator('#mesh-canvas').isVisible();t.stillHidden=!(await p.locator('.mesh-still').isVisible());
 const px=async()=>p.locator('#mesh-canvas').evaluate(cv=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let s=0;for(let i=0;i<d.length;i+=97)s=(s*31+d[i])%1e9;return s});
 const h0=await px();await p.locator('[data-mode="wire"]').click();await p.waitForTimeout(150);t.wirePressed=await p.locator('[data-mode="wire"]').getAttribute('aria-pressed');const h1=await px();
 await p.locator('#mesh-canvas').focus();await p.keyboard.press('ArrowLeft');await p.waitForTimeout(100);const h2=await px();await p.keyboard.press('Home');
 await p.locator('[data-mode="print"]').click();t.printPressed=await p.locator('[data-mode="print"]').getAttribute('aria-pressed');
 t.canvasChangedOnMode=h0!==h1;t.canvasChangedOnArrow=h1!==h2;
 if(w>900){await p.locator('.actions .text-link').click();await p.waitForTimeout(700);t.contactLinkHash=await p.evaluate(()=>location.hash);}
 await p.evaluate(()=>scrollTo(0,0));await p.locator('.actions .btn.primary').click();await p.waitForTimeout(700);t.projectsReached=await p.evaluate(()=>location.hash);
 t.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 out.screens.push({w,h,errors,...t});await c.close();
}
const rm=await b.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}});const rp=await rm.newPage();const rerr=[];rp.on('pageerror',e=>rerr.push(e.message));
await rp.goto(base,{waitUntil:'networkidle'});out.reducedMotion={errors:rerr,canvasVisible:await rp.locator('#mesh-canvas').isVisible(),scrollBehavior:await rp.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),
 animatedElements:await rp.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&s.animationDuration!=='0s'}).length)};
const nj=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const np=await nj.newPage();await np.goto(base);
out.noJS={fallbackVisible:await np.locator('.mesh-still').isVisible(),canvasHidden:!(await np.locator('#mesh-canvas').isVisible()),modesHidden:!(await np.locator('.mesh-modes').isVisible()),heroText:(await np.locator('.intro').innerText()).replace(/\s+/g,' '),projectLinks:await np.locator('noscript a').count(),overflow:await np.evaluate(()=>document.documentElement.scrollWidth>innerWidth)};
await np.screenshot({path:process.argv[3]});
await b.close();console.log(JSON.stringify(out,null,1));
