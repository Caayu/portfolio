import {test} from 'node:test';
import assert from 'node:assert/strict';
import {centerline,createGeometry,crossProduct,normalize,project,initial,tau} from '../../../../malha-core.js';
const close=(a,b,eps=1e-10)=>assert(Math.abs(a-b)<eps,`${a} ≉ ${b}`);
const sub=(a,b)=>a.map((x,k)=>x-b[k]);
const dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0);
test('periodicidade e equação exata da curva',()=>{
  for(let i=0;i<96;i++) {
    const t=tau*i/96,c=centerline(t),r=1.42+.57*Math.cos(3*t);
    c.forEach((x,k)=>close(x,centerline(t+tau)[k]));
    close(Math.hypot(c[0],c[1]),r);close(c[2],.78*Math.sin(3*t));
  }
});
test('normalização e referencial auxiliar estável; erro da diferença finita',()=>{
  let min=1;
  for(let i=0;i<960;i++) {
    const t=tau*i/960,c=centerline(t),T=normalize(sub(centerline(t+.001),c));
    const rawU=crossProduct(T,[0,0,1]);min=Math.min(min,Math.hypot(...rawU));
    const U=normalize(rawU),V=crossProduct(T,U);
    [T,U,V].forEach(v=>close(Math.hypot(...v),1));
    close(dot(T,U),0);close(dot(T,V),0);close(dot(U,V),0);
    const r=1.42+.57*Math.cos(3*t),dr=-1.71*Math.sin(3*t);
    const analytic=normalize([dr*Math.cos(2*t)-2*r*Math.sin(2*t),dr*Math.sin(2*t)+2*r*Math.cos(2*t),2.34*Math.cos(3*t)]);
    assert(Math.hypot(...sub(T,analytic))<.003);
  }
  assert(min>.5,`auxiliary axis margin ${min}`);
});
for(const [sections,sides] of [[96,18],[24,6],[24,30],[144,6],[144,30]]) {
 test(`malha ${sections} × ${sides}: contagens, índices, fechamento e orientação`,()=>{
  const {vertices,faces}=createGeometry(sections,sides);assert.equal(vertices.length,sections*sides);assert.equal(faces.length,sections*sides);
  const edges=new Map();
  for(const f of faces) {
    assert.equal(new Set(f).size,4);
    f.forEach((a,j)=>{
      assert(Number.isInteger(a)&&a>=0&&a<vertices.length);
      const b=f[(j+1)%4],key=[Math.min(a,b),Math.max(a,b)].join(':');
      const e=edges.get(key)||{count:0,balance:0};e.count++;e.balance+=a<b?1:-1;edges.set(key,e);
    });
    const a=vertices[f[0]],b=vertices[f[1]],d=vertices[f[3]],raw=crossProduct(sub(b,a),sub(d,a));
    assert(Math.hypot(...raw)>1e-5);
    const n=normalize(raw);close(Math.hypot(...n),1);
    const c=centerline(tau*Math.floor(f[0]/sides)/sections);
    assert(dot(n,sub(a,c))<0,'inward winding preserved');
  }
  edges.forEach(e=>{assert.equal(e.count,2);assert.equal(e.balance,0);});
  assert.equal(vertices.length-edges.size+faces.length,0);
  vertices.forEach((v,id)=>{assert(v.every(Number.isFinite));const c=centerline(tau*Math.floor(id/sides)/sections);close(Math.hypot(...sub(v,c)),.44);});
  assert.deepEqual(createGeometry(sections,sides),createGeometry(sections,sides));
 });
}
test('rotações preservam comprimento; plano aplica somente escala residual conhecida',()=>{
 const {vertices}=createGeometry();
 for(const view of [initial,{yaw:0,pitch:0},{yaw:2.1,pitch:-1.7},{yaw:20,pitch:50}]) {
  const points=project(vertices,view,0,0);
  points.forEach(([x,y,z],i)=>{
    assert([x,y,z].every(Number.isFinite));
    const corrected=Math.sqrt((x*x+y*y)/(68*68*1.0004)+z*z);
    close(corrected,Math.hypot(...vertices[i]),1e-9);
    const approx=Math.hypot(x/68,y/68,z);
    assert(Math.abs(approx-Math.hypot(...vertices[i]))<.0005);
  });
 }
});
test('referencial periódico, inclusive na costura',()=>{
 const frame=t=>{const T=normalize(sub(centerline(t+.001),centerline(t)));const U=normalize(crossProduct(T,[0,0,1]));return [T,U,crossProduct(T,U)];};
 frame(0).forEach((v,j)=>v.forEach((x,k)=>close(x,frame(tau)[j][k],1e-9)));
});
