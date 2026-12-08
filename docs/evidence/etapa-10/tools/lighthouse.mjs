import {spawn} from 'node:child_process';
import {pages,root} from './translate.mjs';
const out=root+'/docs/evidence/etapa-10/lighthouse';
const server=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',root,'5348','100'],{stdio:'inherit',windowsHide:true});
process.on('exit',()=>server.kill());
// Identical methodology to Stage 09: three clean runs per page/profile,
// simulated Lighthouse mobile/desktop defaults, gzip and 100 ms per response.
const targets=pages.flatMap(f=>[true,false].map(en=>`${en?'en':'pt'}-${f==='index.html'?'home':f.split('/').at(-2)}=http://localhost:5348/portfolio/${en?'en/':''}${f.replace(/index.html$/,'')}`));
const task=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/lighthouse-run.mjs',out,...targets],{stdio:'inherit',windowsHide:true});
const code=await new Promise(resolve=>task.on('exit',resolve));server.kill();process.exitCode=code;
