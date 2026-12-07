import fs from 'node:fs/promises';
const root=new URL('../github-pages/',import.meta.url),urls=new Set();
for(const p of ['index.html','projects/agi-engine/index.html']){const html=await fs.readFile(new URL(p,root),'utf8');for(const m of html.matchAll(/href="(https:[^"]+)"/g))urls.add(m[1]);}
const out=[];const queue=[...urls];
await Promise.all(Array.from({length:3},async()=>{while(queue.length){const url=queue.shift();try{const r=await fetch(url,{method:'HEAD',signal:AbortSignal.timeout(30000)});out.push({url,status:r.status,finalUrl:r.url});}catch(e){out.push({url,error:e.message})}}}));
await fs.writeFile(new URL('docs/evidence/etapa-05/external-links.json',root),JSON.stringify({date:new Date().toISOString(),method:'HEAD with redirect following',results:out},null,2));console.log(JSON.stringify(out));
