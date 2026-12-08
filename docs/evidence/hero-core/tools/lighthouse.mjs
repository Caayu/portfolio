// Same Chrome, gzip, 100ms response delay and 3-run medians as approved stages.
import {spawn} from 'node:child_process';
const root='github-pages',out=root+'/docs/evidence/hero-core/lighthouse';
const servers=[['hero-baseline',5380],[root,5381]].map(([dir,port])=>spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/serve.mjs',dir,String(port),'100'],{stdio:'ignore',windowsHide:true}));
process.on('exit',()=>servers.forEach(s=>s.kill()));
const targets=['before-pt=http://localhost:5380/portfolio/','after-pt=http://localhost:5381/portfolio/','before-en=http://localhost:5380/portfolio/en/','after-en=http://localhost:5381/portfolio/en/'];
const task=spawn(process.execPath,[root+'/docs/evidence/etapa-09/tools/lighthouse-run.mjs',out,...targets],{stdio:'inherit',windowsHide:true});
process.exitCode=await new Promise(resolve=>task.on('exit',resolve));servers.forEach(s=>s.kill());
