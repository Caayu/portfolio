import { chromium } from 'playwright';
const base=process.argv[2]||'http://localhost:5101/';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const sel=['.signature','.text-link','.availability','.hero h1','.role','.summary','.actions','.intro','.mesh-study','.hero','#projetos','#titulo-projetos'];
for(const [w,h] of [[1920,1080],[1440,900],[1350,940],[768,1024],[412,823],[390,844],[320,568]]){
 const out={};
 for(const mode of ['fallback','web']){
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});const p=await c.newPage();
  if(mode==='fallback')await p.route(/\.ttf$/,r=>r.abort());
  await p.goto(base,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
  out[mode]=await p.evaluate(s=>Object.fromEntries(s.map(x=>{const r=document.querySelector(x)?.getBoundingClientRect();return [x,r?[Math.round(r.top),Math.round(r.height),Math.round(r.width)]:null]})),sel);
  await c.close();
 }
 const diff=sel.filter(s=>JSON.stringify(out.fallback[s])!==JSON.stringify(out.web[s])).map(s=>`${s}: fb ${out.fallback[s]} web ${out.web[s]}`);
 console.log(`== ${w}x${h}\n  `+diff.join('\n  '));
}
await b.close();
