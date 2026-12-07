// Recorta faixas de uma captura para inspeção em escala real. Uso: node crop.mjs <png> <outPrefix> <alturaFaixa>
import { chromium } from 'playwright';import fs from 'node:fs/promises';
const [,,src,out,step='1300']=process.argv;const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage();const data=(await fs.readFile(src)).toString('base64');
await p.setContent(`<body style="margin:0"><img src="data:image/png;base64,${data}">`);
const {w,h}=await p.evaluate(async()=>{const i=document.images[0];await i.decode();return {w:i.naturalWidth,h:i.naturalHeight}});
await p.setViewportSize({width:w,height:Math.min(+step,h)});let n=0;
for(let y=0;y<h;y+=+step){await p.evaluate(y=>scrollTo(0,y),y);await p.screenshot({path:`${out}-${++n}.png`,clip:{x:0,y:0,width:w,height:Math.min(+step,h-y)}});}
await b.close();console.log(n,'faixas',w,h);
