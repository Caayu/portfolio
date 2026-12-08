// Refresh static evidence after diagram corrections; no timing measurements.
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import path from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(path.resolve('.audit-tools/package.json'));
const {chromium}=require('playwright');
const out='github-pages/docs/evidence/etapa-09/screens/';
const server=spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/serve.mjs','github-pages','5318','0'],{stdio:'ignore',windowsHide:true});
process.on('exit',()=>server.kill());
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
  for(const [width,height] of [[1920,1080],[1440,900],[768,1024],[390,844],[320,568]]) {
    for(const javaScriptEnabled of [true,false]) {
      const page=await browser.newPage({viewport:{width,height},javaScriptEnabled});
      await page.goto('http://localhost:5318/portfolio/lab/toroidal-knot/',{waitUntil:'networkidle'});
      await page.evaluate(()=>document.fonts.ready);
      for(const img of await page.locator('img').all()) {
        if(await img.isVisible()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());}
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      if(javaScriptEnabled) {
        for(const chapter of ['superficie','reticula'])await page.locator('#'+chapter).screenshot({path:out+`lab-${chapter}-${width}.jpg`,type:'jpeg',quality:85});
      }
      await page.evaluate(()=>scrollTo(0,0));
      await page.screenshot({path:out+`lab-${javaScriptEnabled?'full':'nojs'}-${width}.jpg`,fullPage:true,type:'jpeg',quality:80});
      await page.close();
    }
    console.log('Static diagrams checked and captured:',width);
  }
} finally {await browser.close();server.kill();}
