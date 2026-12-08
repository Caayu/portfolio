import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
const require=createRequire(path.resolve('.audit-tools/package.json')),{chromium}=require('playwright');
const root='github-pages',out=root+'/docs/evidence/hero-core/screens';
await fs.mkdir(out,{recursive:true});
const server=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',root,'5378','0'],{stdio:'ignore',windowsHide:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto('http://localhost:5378/portfolio/',{waitUntil:'networkidle'});
 await page.waitForSelector('#mesh-canvas:not([hidden])');
 const data=await page.locator('canvas').evaluate(c=>c.toDataURL('image/webp',.9).split(',')[1]);
 await fs.writeFile(root+'/assets/nucleo-computacional.webp',Buffer.from(data,'base64'));
 await page.reload({waitUntil:'networkidle'});
 await page.screenshot({path:out+'/preview-1440.png'});
 for(const mode of ['print','exploded','compact','wire']) {
  await page.locator(`[data-mode="${mode}"]`).click();
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.locator('.mesh-stage').screenshot({path:out+`/mode-${mode}.png`});
 }
 await page.setViewportSize({width:320,height:568});
 await page.screenshot({path:out+'/preview-320.png',fullPage:true});
 console.log('Previews and deterministic fallback generated');
} finally {await browser.close();server.kill();}
