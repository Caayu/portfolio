import {chromium} from 'playwright';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const [w,h] of [[320,568],[1440,900]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto('http://localhost:5132/portfolio/projects/agi-engine/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.locator('#validacao').screenshot({path:new URL(`../github-pages/docs/evidence/etapa-05/screens/case-${w}x${h}-validation.png`,import.meta.url).pathname.replace(/^\/(.:)/,'$1')});await p.close();}
await b.close();
