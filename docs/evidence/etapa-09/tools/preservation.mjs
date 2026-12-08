import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root='github-pages', base='072e95c8d0ce6692caaccac0961354d51a3c36fd';
const normalize=b=>b.toString().replaceAll('\r\n','\n');
const files=execFileSync('git',['-C',root,'ls-tree','-r','--name-only',base,'projects','case-study.css','assets','app.js'],{encoding:'utf8'}).trim().split('\n');
for(const file of files) {
  const before=execFileSync('git',['-C',root,'show',base+':'+file],{maxBuffer:30*1024*1024});
  const after=await fs.readFile(root+'/'+file);
  const text=/\.(html|css|js|svg|json|md)$/.test(file);
  assert(text?normalize(before)===normalize(after):before.equals(after),file);
}
await fs.writeFile(root+'/docs/evidence/etapa-09/source-preservation.json',JSON.stringify({base,filesChecked:files.length,allIdentical:true,textComparison:'LF/CRLF normalized',binaryComparison:'byte equality',files},null,2));
console.log('PASS',files.length,'existing study, asset, shared CSS and app files preserved');
