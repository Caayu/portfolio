import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['.audit-tools/serve5.mjs','github-pages','5138','100'],{stdio:'inherit',windowsHide:true});process.on('exit',()=>server.kill());await new Promise(r=>setTimeout(r,600));
const lh=spawn(process.execPath,['.audit-tools/lighthouse7.mjs','github-pages/docs/evidence/etapa-08','home=http://localhost:5138/portfolio/','material-studio=http://localhost:5138/portfolio/projects/material-studio/','vendaguard=http://localhost:5138/portfolio/projects/vendaguard/'],{stdio:'inherit',windowsHide:true});
const code=await new Promise(r=>lh.on('exit',r));server.kill();process.exitCode=code;
