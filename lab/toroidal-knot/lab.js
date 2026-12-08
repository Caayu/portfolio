import {createRenderer, bindInteraction, centerline, project, crossProduct, normalize, tau} from '../../malha-core.js';
const canvas = document.querySelector('#lab-canvas');
const stages = {
  curve: 'Curva central — segmentos ligam amostras de C(t); ainda não há superfície.',
  sections: 'Seções circulares — doze anéis selecionados mostram o plano transversal à curva.',
  wire: 'Malha — quadriláteros conectam seções vizinhas, com preenchimento opaco para ocultar o verso.',
  lit: 'Superfície iluminada — a normal de cada face controla sua intensidade de cinza.',
  print: 'Retícula — a intensidade da superfície controla a área dos pontos magenta.'
};
let normals = false;
function construction({surface, mode, vertices, sections, sides, view}) {
  if (mode !== 'curve' && mode !== 'sections') return false;
  surface.clearRect(0,0,620,430);
  const curve = project(Array.from({length:sections},(_,i)=>centerline(tau*i/sections)),view);
  surface.beginPath();
  curve.forEach(([x,y],i)=>i?surface.lineTo(x,y):surface.moveTo(x,y));
  surface.closePath();surface.lineWidth=2;surface.strokeStyle='#c5fa36';surface.stroke();
  if(mode==='sections') {
    const points=project(vertices,view);
    for(let i=0;i<sections;i+=Math.floor(sections/12)) {
      surface.beginPath();
      for(let j=0;j<sides;j++) {const [x,y]=points[i*sides+j];j?surface.lineTo(x,y):surface.moveTo(x,y);}
      surface.closePath();surface.lineWidth=1;surface.strokeStyle='#ff338e';surface.stroke();
    }
  }
  return true;
}
function overlay({surface,points,faces}) {
  if(!normals) return;
  surface.strokeStyle='#f5db36';surface.lineWidth=1.5;
  // The displayed normals use exactly the face convention used by shared lighting.
  for(let i=0;i<faces.length;i+=Math.floor(faces.length/18)) {
    const f=faces[i],a=points[f[0]],b=points[f[1]],d=points[f[3]];
    const n=normalize(crossProduct([(b[0]-a[0])/68,(b[1]-a[1])/68,b[2]-a[2]],[(d[0]-a[0])/68,(d[1]-a[1])/68,d[2]-a[2]]));
    const x=f.reduce((s,id)=>s+points[id][0],0)/4,y=f.reduce((s,id)=>s+points[id][1],0)/4;
    surface.beginPath();surface.moveTo(x,y);surface.lineTo(x+n[0]*19,y+n[1]*19);surface.stroke();
    surface.fillStyle='#f5db36';surface.fillRect(x-1.5,y-1.5,3,3);
  }
}
const renderer=createRenderer(canvas,{construction,overlay});
if(renderer) {
  renderer.draw();canvas.hidden=false;
  document.querySelector('.lab-still').hidden=true;
  document.querySelector('#lab-controls').hidden=false;
  bindInteraction(canvas,renderer);
  const normalInput=document.querySelector('#normals');
  document.querySelectorAll('[name="stage"]').forEach(input=>input.addEventListener('change',()=>{
    const {yaw,pitch}=renderer.view;renderer.set(yaw,pitch,input.value);
    normalInput.disabled=['curve','sections','print'].includes(input.value);
    // The halftone reads grayscale: keep normal overlays out of that input.
    normals=normalInput.checked&&!normalInput.disabled;
    document.querySelector('#lab-stage').textContent=stages[input.value];renderer.redraw();
  }));
  normalInput.disabled=true;
  normalInput.addEventListener('change',()=>{normals=normalInput.checked;renderer.redraw();});
  const sections=document.querySelector('#sections'),sides=document.querySelector('#sides');
  function tessellate() {
    const n=Number(sections.value),m=Number(sides.value);
    document.querySelector('#sections-value').value=n;
    document.querySelector('#sides-value').value=m;
    const count=new Intl.NumberFormat('pt-BR').format(n*m);
    document.querySelector('#mesh-count').textContent=`${count} vértices / ${count} faces`;
    renderer.tessellate(n,m);
  }
  sections.addEventListener('input',tessellate);sides.addEventListener('input',tessellate);
  document.querySelector('#lab-reset').addEventListener('click',()=>renderer.reset());
}
