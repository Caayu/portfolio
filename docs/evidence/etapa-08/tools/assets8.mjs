import fs from 'node:fs/promises';import {chromium} from 'playwright';import crypto from 'node:crypto';import assert from 'node:assert/strict';import zlib from 'node:zlib';
const out='github-pages/docs/evidence/etapa-08';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),p=await b.newPage();
const bytes=await fs.readFile('github-pages/assets/vendaguard/componentes.webp');
const data=await p.evaluate(async base64=>{const i=new Image();i.src='data:image/webp;base64,'+base64;await i.decode();const c=document.createElement('canvas');c.width=992;c.height=700;c.getContext('2d').drawImage(i,0,0,992,700,0,0,992,700);return c.toDataURL('image/webp',.92).split(',')[1]},bytes.toString('base64'));
const derived=Buffer.from(data,'base64');await fs.writeFile('github-pages/assets/vendaguard/acoes-detail.webp',derived);
const manifest=JSON.parse(await fs.readFile(out+'/images.json','utf8'));manifest.push({repo:'venda-guard',commit:'4cc8bb28ed4bb84ffbb38eee613f68bdab90d191',derivedFrom:'assets/vendaguard/componentes.webp',destination:'assets/vendaguard/acoes-detail.webp',crop:{x:0,y:0,width:992,height:700},width:992,height:700,bytes:derived.length,sha256:crypto.createHash('sha256').update(derived).digest('hex'),transformation:'Recorte superior real, WebP .92; sem criação de conteúdo'});await fs.writeFile(out+'/images.json',JSON.stringify(manifest,null,2));
// Read the exported PNGs independently of the project code. Reconstruct constant PNG rows.
const checks=[];
for(const ch of ['albedo','normal','roughness','metallic','ao','height']){
 const png=await fs.readFile(`github-pages/assets/material-studio/${ch}.png`);let at=8,idat=[],header;
 while(at<png.length){const len=png.readUInt32BE(at),type=png.toString('ascii',at+4,at+8),data=png.subarray(at+8,at+8+len);if(type==='IHDR')header={width:data.readUInt32BE(0),height:data.readUInt32BE(4),depth:data[8],color:data[9]};if(type==='IDAT')idat.push(data);at+=12+len;}
 const {width:w,height:h,depth,color}=header,bpp=(color===2?3:1)*depth/8,stride=w*bpp,raw=zlib.inflateSync(Buffer.concat(idat)),pixels=Buffer.alloc(stride*h);let i=0;
 const paeth=(a,b,c)=>{const v=a+b-c,pa=Math.abs(v-a),pb=Math.abs(v-b),pc=Math.abs(v-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c};
 for(let y=0;y<h;y++){const f=raw[i++];for(let x=0;x<stride;x++){const left=x>=bpp?pixels[y*stride+x-bpp]:0,up=y?pixels[(y-1)*stride+x]:0,corner=y&&x>=bpp?pixels[(y-1)*stride+x-bpp]:0;pixels[y*stride+x]=(raw[i++]+(f===0?0:f===1?left:f===2?up:f===3?Math.floor((left+up)/2):paeth(left,up,corner)))&255;}}
 const expected={albedo:[230,230,230],normal:[128,128,255],roughness:[13],metallic:[255],ao:[255],height:[128,0]}[ch];
 assert.equal(w,1024);assert.equal(h,1024);assert.equal(depth,ch==='height'?16:8);assert(pixels.every((v,k)=>v===expected[k%bpp]),ch);
 checks.push({channel:ch,...header,allPixelsEqual:expected,assertion:'Original export constant, decoded independently with PNG unfilter and zlib; not a rerun of the Material Studio pipeline.'});
}
await fs.writeFile(out+'/material-png-checks.json',JSON.stringify(checks,null,2));await b.close();console.log('crop and six PNGs verified');
