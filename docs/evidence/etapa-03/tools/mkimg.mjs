// Recorta/reencoda uma imagem com o Chrome (canvas). Uso: node mkimg.mjs <src> <out.webp> <x> <y> <w> <h> <qualidade 0-1>
import { chromium } from 'playwright';import fs from 'node:fs/promises';
const [,,src,out,x,y,w,h,q='0.9']=process.argv;const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage();const mime=src.endsWith('.png')?'image/png':'image/jpeg';const data=(await fs.readFile(src)).toString('base64');
const res=await p.evaluate(async({data,mime,x,y,w,h,q})=>{const i=new Image();i.src=`data:${mime};base64,${data}`;await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,x,y,w,h,0,0,w,h);
 const bl=await new Promise(r=>c.toBlob(r,'image/webp',q));const a=new Uint8Array(await bl.arrayBuffer());let s='';for(const v of a)s+=String.fromCharCode(v);return {b64:btoa(s),nw:i.naturalWidth,nh:i.naturalHeight}},{data,mime,x:+x,y:+y,w:+w,h:+h,q:+q});
await fs.writeFile(out,Buffer.from(res.b64,'base64'));console.log(out,res.nw+'x'+res.nh,'->',w+'x'+h,'q'+q,Buffer.from(res.b64,'base64').length,'bytes');await b.close();
