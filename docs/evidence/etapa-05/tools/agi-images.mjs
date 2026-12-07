import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const b = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const p = await b.newPage(); const manifest=[];
for(const name of ['village','collision','lab']) {
 const src=await fs.readFile(new URL(`agi-source-images/${name}.png`,import.meta.url));
 const versions=[];
 for(const width of (name==='village'?[800,1600]:name==='collision'?[800,1600]:[960])) {
  const r=await p.evaluate(async({b64,width})=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=Math.min(width,i.width);c.height=Math.round(i.height*c.width/i.width);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return {data:c.toDataURL('image/webp',.86).split(',')[1],width:c.width,height:c.height,originalWidth:i.width,originalHeight:i.height};},{b64:src.toString('base64'),width});
  const data=Buffer.from(r.data,'base64');const filename=`${name}-${r.width}.webp`;
  await fs.writeFile(new URL('../github-pages/assets/agi-engine/'+filename,import.meta.url),data);
  versions.push({filename,width:r.width,height:r.height,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')});
 }
 manifest.push({name,sourceSha256:crypto.createHash('sha256').update(src).digest('hex'),versions});
}
await b.close();await fs.writeFile(new URL('../github-pages/docs/evidence/etapa-05/images.json',import.meta.url),JSON.stringify(manifest,null,2));console.log(JSON.stringify(manifest));
