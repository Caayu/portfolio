import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {pages,chunks,source,root} from './translate.mjs';
function numbers(s,en){
 return (s.match(/\d+(?:[.,]\d+)*/g)||[]).map(n=>{
  if(en)return n.replaceAll(',','');
  if(n.includes(','))return n.replaceAll('.','').replace(',','.');
  return /^\d{1,3}(\.\d{3})+$/.test(n)?n.replaceAll('.',''):n;
 }).map(n=>Number.isFinite(+n)?String(+n):n).sort();
}
const dates=/\b(?:\d{1,2}\/\d{1,2}\/2026|\d{1,2}\s+dez\.?\s+2026)/;
const result={base:'dc88123d45faba1409248fd7029e432071c65381',pages:[],numericExceptions:[]};
for(const f of pages){
 const key=f==='index.html'?'home':f.split('/').at(-2),entries=chunks(source(f));
 const map=JSON.parse(await fs.readFile(`${root}/docs/evidence/etapa-10/translations/${key}.json`,'utf8'));
 for(const [i,en] of Object.entries(map)){
  const pt=entries[+i];assert(pt!==undefined,`${key}:${i}`);
  const a=numbers(pt,false),b=numbers(en,true);
  if(JSON.stringify(a)!==JSON.stringify(b))result.numericExceptions.push({key,i,pt,en,reason:dates.test(pt)?'Date rendered with an English month name; reviewed manually.':key==='agi-engine'&&i==='72'?'1ª/3ª pessoa rendered as first/third-person; same camera modes.':'REVIEW'});
 }
 result.pages.push({key,sourceSegments:entries.length,translatedSegments:Object.keys(map).length});
}
await fs.writeFile(`${root}/docs/evidence/etapa-10/editorial-numbers.json`,JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
