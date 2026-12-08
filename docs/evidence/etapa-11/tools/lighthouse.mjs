// Run from workspace parent. Reuse approved measurement method; homes only (12 runs).
import {spawn} from 'node:child_process';
const root='github-pages',out=root+'/docs/evidence/etapa-11/complemento/lighthouse';
const server=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',root,'5358','100'],{stdio:'ignore',windowsHide:true});
process.on('exit',()=>server.kill());
const task=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/lighthouse-run.mjs',out,'pt-home=http://localhost:5358/portfolio/','en-home=http://localhost:5358/portfolio/en/'],{stdio:'inherit',windowsHide:true});
const code=await new Promise(resolve=>task.on('exit',resolve));server.kill();process.exitCode=code;
