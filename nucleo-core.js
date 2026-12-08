// Computational core: four procedural XY layers, separated on the local Z axis.
// Reuses the approved print composition, demand rendering and input contract.
import {createRenderer as createPrintRenderer, bindInteraction, crossProduct, normalize} from './malha-core.js';
export {bindInteraction};

export function createCoreGeometry(compact = false) {
  const faces = [], traces = [], layers = [];
  const gap = compact ? .34 : 1.4;
  const box = (x, y, z, w, h, d, accent = false) => {
    const p = [[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],
      [x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]];
    for (const ids of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])
      faces.push({points:ids.map(i=>p[i]), accent});
  };
  const frame = (x,y,z,w,h,t=.09) => {
    box(x,y,z,w,t,.09); box(x,y+h-t,z,w,t,.09);
    box(x,y+t,z,t,h-2*t,.09); box(x+w-t,y+t,z,t,h-2*t,.09);
  };
  const trace = (points, accent = true) => traces.push({points,accent});
  for (let i=0;i<4;i++) {
    const z = (1.5-i)*gap;
    layers.push({id:i+1,z});
    // A common chassis makes the four different structures read as one assembly.
    frame(-1.45,-1,z,2.9,2,.11);
    for (const x of [-1.32,1.23]) for (const y of [-.87,.78]) box(x,y,z+.09,.09,.09,.07,true);
    if(i===0) { // Interface: open viewport, hierarchy bars and fine registration grid.
      frame(-1.12,-.67,z,2.24,1.33,.045);
      box(-.98,-.52,z+.04,1.42,.09,.07);
      box(-.98,-.32,z+.04,.84,.045,.06,true);
      frame(-.98,-.08,z,1.22,.53,.035);
      for(let j=0;j<4;j++) box(.48,-.1+j*.17,z,.48,.045,.06);
      for(let j=0;j<5;j++) trace([[-.9+j*.23,.05,z+.1],[-.9+j*.23,.35,z+.1]],false);
    } else if(i===1) { // Services: three independent modules linked by a routing bus.
      for(let j=0;j<3;j++) {
        const x=-1.12+j*.8;
        frame(x,-.63,z,.62,.8,.07);
        box(x+.12,-.45,z,.31,.35,.17);
        trace([[x+.3,.18,z+.12],[x+.3,.53,z+.12],[.95,.53,z+.12]]);
      }
      box(-1.13,.49,z,2.26,.08,.08,true);
    } else if(i===2) { // Data: five striped storage planes with a shared index rail.
      for(let j=0;j<5;j++) {
        const y=-.69+j*.29;
        box(-1.09,y,z,1.92,.16,.12);
        for(let k=0;k<4;k++) trace([[-.92+k*.39,y+.075,z+.125],[-.71+k*.39,y+.075,z+.125]],false);
      }
      box(1.01,-.7,z,.09,1.4,.13,true);
      for(let j=0;j<5;j++) trace([[.83,-.61+j*.29,z+.13],[1.05,-.61+j*.29,z+.13]]);
    } else { // Computation: an open lattice of nine internal execution volumes.
      for(let j=0;j<3;j++) for(let k=0;k<3;k++) box(-.99+j*.73,-.65+k*.5,z,.48,.29,.22);
      for(let j=0;j<2;j++) {
        trace([[-.3+j*.73,-.79,z+.03],[-.3+j*.73,.8,z+.03]]);
        trace([[-1.22,-.23+j*.5,z+.03],[1.22,-.23+j*.5,z+.03]]);
      }
    }
  }
  // Alignment connectors stop short of the plates in the exploded view.
  for(let i=0;i<3;i++) for(const x of [-1.28,1.28])
    trace([[x,.84,layers[i+1].z+.18],[x,.84,layers[i].z-.07]],false);
  return {faces,traces,layers};
}

export function projectCore(points, view) {
  const cy=Math.cos(view.yaw-.24), sy=Math.sin(view.yaw-.24);
  const cx=Math.cos(view.pitch+.18), sx=Math.sin(view.pitch+.18);
  return points.map(([x,y,z])=>{
    const a=x*cy+z*sy, b=z*cy-x*sy;
    const c=y*cx-b*sx, depth=y*sx+b*cx;
    return [325+54*(a*.98+c*.2),209+54*(c*.98-a*.2),depth];
  });
}

export function createCoreRenderer(canvas) {
  const exploded=createCoreGeometry(), compact=createCoreGeometry(true);
  function construction({surface,mode,view}) {
    surface.clearRect(0,0,620,430);
    const geometry=mode==='compact'?compact:exploded;
    const primitives=[...geometry.faces.map(f=>({...f,face:true})),...geometry.traces];
    const projected=primitives.map(p=>({...p,points:projectCore(p.points,view)}));
    projected.sort((a,b)=>a.points.reduce((s,p)=>s+p[2],0)/a.points.length-b.points.reduce((s,p)=>s+p[2],0)/b.points.length);
    for(const item of projected) {
      const p=item.points;
      surface.beginPath(); p.forEach(([x,y],i)=>i?surface.lineTo(x,y):surface.moveTo(x,y));
      if(item.face) {
        surface.closePath();
        const v=(a,b)=>a.map((n,k)=>(n-b[k])/(k===2?1:54));
        const n=normalize(crossProduct(v(p[1],p[0]),v(p[3],p[0])));
        const light=Math.min(1,Math.max(0,.35+Math.abs(n[2])*.42-n[0]*.17-n[1]*.16));
        surface.fillStyle=mode==='wire'?'#10110f':item.accent?'#c5fa36':`rgb(${Math.round(65+light*100)},15,${Math.round(39+light*36)})`;
        surface.fill();
      }
      surface.strokeStyle=item.accent?'#c5fa36':mode==='wire'?'#ff338e':'#f64b95';
      surface.lineWidth=item.face?.85:1.05; surface.stroke();
    }
    if(mode==='print'||mode==='compact') {
      // One bounded pixel pass, rather than hundreds of CanvasPattern fills.
      // The sphere enclosing every possible rotation fits this 360px square.
      const pixels=surface.getImageData(145,29,360,360), data=pixels.data;
      for(let y=0;y<360;y++)for(let x=0;x<360;x++) {
        const k=(y*360+x)*4;
        if(!data[k+3]||data[k+1]>data[k]||data[k]>205)continue; // Preserve lime and contour ink.
        const shade=Math.min(1,Math.max(0,(data[k]-45)/170));
        const row=Math.floor((y+29)/5),dx=((x+145+(row%2)*2.5)%5)-2.5,dy=((y+29)%5)-2.5;
        const dot=dx*dx+dy*dy<.65+shade*3.2;
        data[k]=dot?255:37+Math.round(shade*36);
        data[k+1]=dot?(shade>.84?102:38):9;
        data[k+2]=dot?(shade>.84?165:131):28;
      }
      surface.putImageData(pixels,145,29);
    }
    // Numerical callouts stay attached to the rotating layer, without language in pixels.
    surface.font='10px monospace'; surface.textBaseline='middle';
    for(const {id,z} of geometry.layers) {
      const [[x,y]]=projectCore([[1.56,-.78,z+.1]],view);
      surface.fillStyle='#c5fa36'; surface.fillText(String(id).padStart(2,'0'),x+4,y);
    }
    return true;
  }
  return createPrintRenderer(canvas,{construction});
}
