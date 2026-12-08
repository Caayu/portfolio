import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root,pages,source} from './translate.mjs';
const base='https://caayu.github.io/portfolio/',result={pages:[],resources:[],sitemap:[]};
for(const file of pages)for(const en of [false,true]){
 const f=(en?'en/':'')+file,html=await fs.readFile(root+'/'+f,'utf8'),url=base+(en?'en/':'')+file.replace(/index.html$/,'');
 const external=s=>[...s.matchAll(/<a\b[^>]*\bhref="(https?:[^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(external(html),external(source(file)),`external sources ${f}`);
 if(!en){const body=s=>s.split(/<body\b/)[1].replace(/<nav class="language-switch"[\s\S]*?<\/nav>/,'').replace(/\s+/g,' ').trim();assert.equal(body(html),body(source(file)),`Portuguese editorial content ${f}`);}
 assert(html.includes(`lang="${en?'en-US':'pt-BR'}"`));
 assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1],url);
 assert.equal(html.match(/property="og:url" content="([^"]+)"/)[1],url);
 assert(html.includes(`property="og:locale" content="${en?'en_US':'pt_BR'}"`));
 for(const prop of ['title','description','image','image:alt'])assert(html.match(new RegExp(`property="og:${prop}"\\s+content="[^"]+"`)),f+':'+prop);
 const alternates=[...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];assert.equal(alternates.length,3);
 for(const lang of ['pt-BR','en-US','x-default'])assert.equal(alternates.find(m=>m[1]===lang)[2],base+(lang==='en-US'?'en/':'')+file.replace(/index.html$/,''));
 // Shared CSS/JS URLs get one Stage 10 cache key, while resources remain unique.
 const resources=[...html.matchAll(/<(?:script|link|img|source)\b[^>]*(?:src|href|srcset)="([^"]+)"/g)].map(m=>m[1]);
 for(const value of resources)for(const item of value.split(',')){
  const v=item.trim().split(/\s+/)[0];if(/^(?:https?:|#)/.test(v))continue;
  const target=path.posix.normalize(path.posix.join(path.posix.dirname(f),v.split(/[?#]/)[0]));await fs.access(root+'/'+target);result.resources.push({page:f,target});
 }
 result.pages.push({file:f,url,metadata:'PASS',reciprocity:'PASS'});
}
const sitemap=await fs.readFile(root+'/sitemap.xml','utf8');result.sitemap=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.equal(result.sitemap.length,14);assert.deepEqual([...result.sitemap].sort(),result.pages.map(p=>p.url).sort());
assert.equal((await fs.readdir(root+'/en')).filter(f=>f==='assets').length,0);
await fs.writeFile(root+'/docs/evidence/etapa-10/seo.json',JSON.stringify(result,null,2));console.log('PASS',result.pages.length,'canonical pages;',result.resources.length,'relative resource paths; 14 sitemap URLs');
