import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import fs from 'node:fs/promises';import path from 'node:path';import os from 'node:os';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
// Uso: node lh-compare.mjs <outDir> <label=url>... ; 3 execuções por perfil, throttling devtools (rede/CPU aplicados de fato).
const [out,...targets]=process.argv.slice(2);await fs.mkdir(out,{recursive:true});
const RUNS=+(process.env.RUNS||3);
const mobileSettings={throttlingMethod:'devtools',throttling:{rttMs:150,throughputKbps:1638.4,requestLatencyMs:562.5,downloadThroughputKbps:1474.56,uploadThroughputKbps:675,cpuSlowdownMultiplier:4}};
const desktopSettings={throttlingMethod:'devtools',throttling:{rttMs:40,throughputKbps:10240,requestLatencyMs:150,downloadThroughputKbps:9216,uploadThroughputKbps:9216,cpuSlowdownMultiplier:1}};
const summary={date:new Date().toISOString(),os:`${os.type()} ${os.release()} ${os.arch()}`,node:process.version,runsPerProfile:RUNS,results:[]};
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
for(const t of targets){const [label,url]=t.split('=');
 for(const mode of ['mobile','desktop']){
  const runs=[];
  for(let i=0;i<RUNS;i++){
   const chrome=await chromeLauncher.launch({chromePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',chromeFlags:['--headless','--disable-gpu','--no-first-run']});
   try{
    const cfg=mode==='desktop'?{...desktopConfig,settings:{...desktopConfig.settings,...desktopSettings}}:{extends:'lighthouse:default',settings:mobileSettings};
    const r=await lighthouse(url,{port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},cfg);
    const l=r.lhr;const shifts=(l.audits['layout-shifts']?.details?.items||[]).map(x=>({score:+x.score.toFixed(6),node:x.node?.selector}));
    const run={i,fetchTime:l.fetchTime,formFactor:l.configSettings.formFactor,throttlingMethod:l.configSettings.throttlingMethod,screen:l.configSettings.screenEmulation,
     scores:Object.fromEntries(Object.entries(l.categories).map(([k,v])=>[k,Math.round(v.score*100)])),
     cls:l.audits['cumulative-layout-shift'].numericValue,lcp:l.audits['largest-contentful-paint'].numericValue,fcp:l.audits['first-contentful-paint'].numericValue,tbt:l.audits['total-blocking-time'].numericValue,
     bytes:l.audits['total-byte-weight'].numericValue,shifts,warnings:l.runWarnings};
    runs.push(run);
    await fs.writeFile(path.join(out,`lh-${label}-${mode}-${i+1}.json`),r.report[0]);
    console.log(label,mode,i+1,'CLS',run.cls.toFixed(6),'LCP',run.lcp.toFixed(0),'perf',run.scores.performance);
   }finally{await chrome.kill();}
  }
  summary.results.push({label,url,mode,median:{cls:med(runs.map(r=>r.cls)),lcp:med(runs.map(r=>r.lcp)),fcp:med(runs.map(r=>r.fcp)),tbt:med(runs.map(r=>r.tbt)),performance:med(runs.map(r=>r.scores.performance)),bytes:med(runs.map(r=>r.bytes))},runs});
 }
}
await fs.writeFile(path.join(out,'lighthouse-compare.json'),JSON.stringify(summary,null,2));
for(const r of summary.results)console.log(r.label,r.mode,JSON.stringify(r.median));
