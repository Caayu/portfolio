import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/serve.mjs','github-pages','5298','100'],{stdio:'inherit',windowsHide:true});process.on('exit',()=>server.kill());
// Reuse the exact previous methodology, limited to home and the new laboratory.
const lh=spawn(process.execPath,['github-pages/docs/evidence/etapa-09/tools/lighthouse-run.mjs','github-pages/docs/evidence/etapa-09','home=http://localhost:5298/portfolio/','lab=http://localhost:5298/portfolio/lab/toroidal-knot/'],{stdio:'inherit',windowsHide:true});
const code=await new Promise(r=>lh.on('exit',r));server.kill();process.exitCode=code;
