import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
const out=path.resolve('github-pages/docs/evidence');await fs.mkdir(out,{recursive:true});
const summary={date:new Date().toISOString(),os:`${os.type()} ${os.release()} ${os.arch()}`,node:process.version,url:'https://caayu.github.io/portfolio/',runs:[]};
const modes=process.argv.slice(2).length?process.argv.slice(2):['mobile','desktop'];
if(modes.length===1){try{summary.runs=JSON.parse(await fs.readFile(path.join(out,'lighthouse-summary.json'),'utf8')).runs.filter(r=>!modes.includes(r.mode));}catch{}}
for(const mode of modes){
 const chrome=await chromeLauncher.launch({chromePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',chromeFlags:['--headless','--disable-gpu','--no-first-run']});
 try{
  const r=await lighthouse(summary.url,{port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},mode==='desktop'?desktopConfig:undefined);
  await fs.writeFile(path.join(out,`lighthouse-${mode}.json`),r.report[0]);await fs.writeFile(path.join(out,`lighthouse-${mode}.html`),r.report[1]);
  const l=r.lhr;const metrics={};for(const key of ['first-contentful-paint','largest-contentful-paint','cumulative-layout-shift','total-blocking-time','speed-index','total-byte-weight'])metrics[key]={value:l.audits[key]?.numericValue,display:l.audits[key]?.displayValue};
  const run={mode,fetchTime:l.fetchTime,lighthouseVersion:l.lighthouseVersion,userAgent:l.userAgent,environment:l.environment,configSettings:l.configSettings,scores:Object.fromEntries(Object.entries(l.categories).map(([k,v])=>[k,v.score*100])),metrics,warnings:l.runWarnings,failures:Object.values(l.audits).filter(a=>a.score!==null&&a.score<1).map(a=>({id:a.id,title:a.title,score:a.score,displayValue:a.displayValue}))};summary.runs.push(run);console.log(JSON.stringify(run,null,2));
 }finally{await chrome.kill();}
}
await fs.writeFile(path.join(out,'lighthouse-summary.json'),JSON.stringify(summary,null,2));
