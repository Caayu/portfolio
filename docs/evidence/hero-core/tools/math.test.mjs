import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCoreGeometry,projectCore} from '../../../../nucleo-core.js';
import {crossProduct,initial} from '../../../../malha-core.js';
for(const compact of [false,true]) test(`finite, nondegenerate geometry; all rotations fit canvas (${compact?'compact':'exploded'})`,()=>{
 const g=createCoreGeometry(compact);
 const radius=Math.max(...g.faces.flatMap(f=>f.points.map(p=>Math.hypot(...p))));
 assert(radius*54*Math.hypot(.98,.2)<180,'all rotations fit the bounded halftone region');
 assert.equal(g.layers.length,4);
 assert(g.layers.every((l,i)=>!i||l.z<g.layers[i-1].z));
 for(const {points:p} of g.faces) {
  assert.equal(p.length,4);
  assert(p.flat().every(Number.isFinite));
  const sub=(a,b)=>a.map((v,k)=>v-b[k]);
  assert(Math.hypot(...crossProduct(sub(p[1],p[0]),sub(p[3],p[0])))>1e-6);
 }
 for(let y=0;y<24;y++)for(let p=0;p<24;p++) {
  const points=projectCore(g.faces.flatMap(f=>f.points),{yaw:y*Math.PI/12,pitch:p*Math.PI/12});
  assert(points.every(([x,y,z])=>Number.isFinite(z)&&x>0&&x<620&&y>0&&y<430));
 }
 assert.deepEqual(g,createCoreGeometry(compact),'deterministic');
 const projected=projectCore(g.faces.flatMap(f=>f.points),initial);
 console.log({compact,faces:g.faces.length,traces:g.traces.length,bounds:[Math.min(...projected.map(p=>p[0])),Math.max(...projected.map(p=>p[0])),Math.min(...projected.map(p=>p[1])),Math.max(...projected.map(p=>p[1]))]});
});
test('compact shares XY geometry and topology; Z separation only',()=>{
 const a=createCoreGeometry(),b=createCoreGeometry(true);
 assert.equal(a.faces.length,b.faces.length);
 a.faces.forEach((f,i)=>f.points.forEach((p,j)=>assert.deepEqual(p.slice(0,2),b.faces[i].points[j].slice(0,2))));
 assert(a.layers[0].z-a.layers[3].z>3*(b.layers[0].z-b.layers[3].z));
});
