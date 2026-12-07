import fs from 'node:fs/promises';
const html=await fs.readFile('github-pages/projects/vale-verde/index.html','utf8');
const urls=[...new Set([...html.matchAll(/href="(https:[^"]+)"/g)].map(x=>x[1]).filter(x=>!x.includes('/portfolio/projects/vale-verde/')))];
const results=[];for(let i=0;i<urls.length;i+=4)await Promise.all(urls.slice(i,i+4).map(async url=>{try{const r=await fetch(url,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(20000)});results.push({url,status:r.status});}catch(e){results.push({url,error:e.message})}}));
await fs.writeFile('github-pages/docs/evidence/etapa-06/external-links.json',JSON.stringify(results,null,2));console.log({checked:results.length,failures:results.filter(x=>x.status!==200)});
