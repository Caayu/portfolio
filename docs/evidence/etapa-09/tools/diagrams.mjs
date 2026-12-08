import fs from 'node:fs/promises';
import {centerline,project,initial,tau} from '../../../../malha-core.js';
const root='github-pages/lab/toroidal-knot/';
const path=points=>points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
const text=(x,y,s)=>`<text x="${x}" y="${y}">${s}</text>`;
const line=(x1,y1,x2,y2,color='#68695e')=>`<path d="M${x1},${y1}L${x2},${y2}" stroke="${color}" fill="none"/>`;
async function sheet(name,panels) {
 const n=panels.length;
 for(const mobile of [false,true]) {
  const w=mobile?320:1000,h=mobile?n*350:370;
  const groups=panels.map((p,i)=>`<g transform="translate(${mobile?10:15+i*330},${mobile?10+i*350:15})">${p}</g>`).join('');
  await fs.writeFile(root+name+(mobile?'-mobile':'')+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>rect{shape-rendering:crispEdges}text{font:17px sans-serif;fill:#10110f}path{stroke-width:2} .title{font-weight:bold}</style><rect width="100%" height="100%" fill="#eceadd"/>${groups}</svg>`);
 }
}
const signal=(freq,fn,title,color)=>text(10,24,title)+line(20,180,290,180)+line(20,60,20,290)+`<path d="${path(Array.from({length:241},(_,i)=>[20+270*i/240,180-fn(freq*tau*i/240)*90]))}" fill="none" stroke="${color}"/>`+text(20,320,'0')+text(255,320,'2π');
const curve=project(Array.from({length:193},(_,i)=>centerline(tau*i/192)),initial,0,0).map(([x,y])=>[150+x*.88,180+y*.88]);
await sheet('curve',[signal(2,Math.cos,'01 / cos(2t): duas voltas','#2e4e12'),signal(3,Math.sin,'02 / sin(3t): três ciclos','#bd1756'),text(10,24,'03 / C(t) no espaço')+`<path d="${path(curve)}" fill="none" stroke="#bd1756"/>`+text(10,320,'Projeção inicial da curva real')]);
const ellipse=(cx,cy,rx,ry,color)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="${color}" stroke-width="2" fill="none"/>`;
const tubePoint=(i,j)=>[60+i*90+38*Math.cos(j*tau/8),180-i*20+80*Math.sin(j*tau/8)];
const face=[tubePoint(0,3),tubePoint(1,3),tubePoint(1,4),tubePoint(0,4)];
await sheet('tube',[
 text(10,24,'01 / Direção local')+`<path d="M20,270Q100,280 150,180T280,95" fill="none" stroke="#bd1756"/>`+line(100,240,220,95,'#2e4e12')+text(220,90,'T')+`<circle cx="150" cy="180" r="5" fill="#10110f"/>`+text(155,206,'C(t)')+text(10,320,'T: diferença normalizada'),
 text(10,24,'02 / Plano transversal')+ellipse(150,180,110,60,'#bd1756')+line(150,180,270,180,'#2e4e12')+line(150,180,150,105,'#2e4e12')+text(270,205,'U')+text(160,100,'V')+line(150,180,225,136,'#bd1756')+text(207,130,'r')+text(10,320,'P = C + r(U cos θ + V sin θ)'),
 text(10,24,'03 / Vértices → faces')+`<path d="${path(face)}Z" fill="#bd1756" opacity=".25"/>`+[60,150,240].map((cx,i)=>ellipse(cx,180-i*20,38,80,'#10110f')).join('')+[0,1,2,3,4,5,6,7].map(j=>line(...tubePoint(0,j),...tubePoint(2,j),'#bd1756')).join('')+face.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#bd1756"/>`).join('')+text(10,320,'Costura: (i + 1) mod seções')]);
const patches=[.15,.5,.9].map(q=>{
 let dots='',ink='';
 // Identical pixel threshold and palette to applyHalftone, expanded uniformly 4x.
 for(let y=0;y<25;y++)for(let x=0;x<60;x++) {
  const row=Math.floor(y/5),dx=((x+(row%2)*2.5)%5)-2.5,dy=(y%5)-2.5,bright=dx*dx+dy*dy<q*12.4;
  if(bright)dots+=`<rect x="${20+x*4}" y="${100+y*4}" width="4" height="4" fill="#10110f"/>`;
  const c=bright?(q>.84?'rgb(255,102,165)':'rgb(255,38,131)'):`rgb(${37+Math.round(36*q)},9,28)`;
  ink+=`<rect x="${20+x*4}" y="${230+y*4}" width="4" height="4" fill="${c}"/>`;
 }
 const g=Math.round(q*255);
 return text(20,24,`Intensidade q = ${q.toFixed(2).replace('.',',')}`)+`<rect x="20" y="40" width="240" height="30" fill="rgb(${g},${g},${g})" stroke="#68695e"/>`+text(20,92,'Máscara de pontos')+dots+text(20,222,'Paleta magenta')+ink;
});
await sheet('halftone',patches);
let html=await fs.readFile(root+'index.html','utf8');
for(const name of ['curve','tube','halftone'])if(!html.includes(`srcset="${name}-mobile.svg"`))html=html.replace(new RegExp(`<img src="${name}\\.svg"[^>]*>`),m=>`<picture><source media="(max-width: 600px)" srcset="${name}-mobile.svg" width="320" height="1050" />${m.replace(/height="\d+"/,'height="370"')}</picture>`);
await fs.writeFile(root+'index.html',html);
