import fs from 'node:fs/promises';import {spawn} from 'node:child_process';
const out='github-pages/docs/evidence/etapa-08';await fs.mkdir(out+'/lighthouse-initial',{recursive:true});
for(const f of await fs.readdir(out))if(/^lh-(material-studio|vendaguard)-/.test(f))await fs.rename(out+'/'+f,out+'/lighthouse-initial/'+f);
await fs.copyFile(out+'/lighthouse-compare.json',out+'/lighthouse-initial/lighthouse-compare.json');
const previous=JSON.parse(await fs.readFile(out+'/lighthouse-compare.json','utf8'));
const server=spawn(process.execPath,['.audit-tools/serve5.mjs','github-pages','5138','100'],{stdio:'inherit',windowsHide:true});process.on('exit',()=>server.kill());await new Promise(r=>setTimeout(r,600));
const lh=spawn(process.execPath,['.audit-tools/lighthouse7.mjs',out,'material-studio=http://localhost:5138/portfolio/projects/material-studio/','vendaguard=http://localhost:5138/portfolio/projects/vendaguard/'],{stdio:'inherit',windowsHide:true});
const code=await new Promise(r=>lh.on('exit',r));server.kill();if(code!==0)process.exit(code);
const current=JSON.parse(await fs.readFile(out+'/lighthouse-compare.json','utf8'));current.results=[...previous.results.filter(r=>r.label==='home'),...current.results];current.homeMeasuredAt=previous.date;current.note='Home unchanged after first round. New pages remeasured after explicit cover aspect-ratios; initial failing run kept in lighthouse-initial.';await fs.writeFile(out+'/lighthouse-compare.json',JSON.stringify(current,null,2));
