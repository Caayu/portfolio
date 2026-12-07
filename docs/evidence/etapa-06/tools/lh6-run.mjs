import {spawn} from 'node:child_process';
const s=spawn(process.execPath,['.audit-tools/serve5.mjs','github-pages','5136','100'],{stdio:'inherit',windowsHide:true});
process.on('exit',()=>s.kill());await new Promise(r=>setTimeout(r,600));
const lh=spawn(process.execPath,['.audit-tools/lighthouse5.mjs','github-pages/docs/evidence/etapa-06','home=http://localhost:5136/portfolio/','vale-verde=http://localhost:5136/portfolio/projects/vale-verde/'],{stdio:'inherit',windowsHide:true});
const code=await new Promise(r=>lh.on('exit',r));s.kill();process.exitCode=code;
