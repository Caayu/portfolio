// Build-time authoring helper. Public pages contain complete static HTML.
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
export const root='github-pages';
export const pages=['index.html',...['agi-engine','vale-verde','cerne','material-studio','vendaguard'].map(x=>`projects/${x}/index.html`),'lab/toroidal-knot/index.html'];
export const norm=s=>s.replace(/\s+/g,' ').trim();
// Displayed mathematical literals are localized; identifiers and commands stay exact.
export const equationFormatting=new Map([
 ['L = 0,2126 R + 0,7152 G + 0,0722 B','L = 0.2126 R + 0.7152 G + 0.0722 B'],
 ['ψ = −0,34','ψ = −0.34'],['φ = 0,65','φ = 0.65'],
 ['[[0,98; 0,20], [−0,20; 0,98]]','[[0.98; 0.20], [−0.20; 0.98]]']
]);
export const normalizedCode=s=>equationFormatting.get(s)??s;
export const source=file=>execFileSync('git',['-C',root,'show',`dc88123d45faba1409248fd7029e432071c65381:${file}`],{encoding:'utf8',maxBuffer:1024*1024});
export function chunks(html) {
 const entries=[],seen=new Set();let skip=false;
 for(const m of html.matchAll(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g)) {
  const s=m[0];if(/^<!--/.test(s))continue;
  if(s.startsWith('<')) {
   if(/^<(script|style|code)\b/i.test(s))skip=true;
   if(/^<\/(script|style|code)>/i.test(s))skip=false;
   for(const a of s.matchAll(/\b(alt|aria-label|title|data-label)="([^"]*)"/g))add(a[2]);
   if(/^<meta\b/.test(s)&&/(?:name="description"|property="og:(?:title|description|image:alt)")/.test(s))add(s.match(/content="([^"]*)"/)?.[1]||'');
  }else if(!skip)add(s);
 }
 function add(s){s=norm(s);if(s&&!seen.has(s)){seen.add(s);entries.push(s);}}
 return entries;
}
export async function translate(file) {
 let html=source(file);const entries=chunks(html);
 const key=file==='index.html'?'home':file.split('/').at(-2);
 const data=JSON.parse(await fs.readFile(`${root}/docs/evidence/etapa-10/translations/${key}.json`,'utf8'));
 const map=new Map(Object.entries(data).map(([i,s])=>[entries[+i],s]));let skip=false;
 html=html.replace(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g,s=>{
  if(/^<!--/.test(s))return s;
  if(s.startsWith('<')){
   if(/^<(script|style|code)\b/i.test(s))skip=true;
   if(/^<\/(script|style|code)>/i.test(s))skip=false;
   s=s.replace(/\b(alt|aria-label|title|data-label)="([^"]*)"/g,(a,k,v)=>`${k}="${map.get(norm(v))??v}"`);
   if(/^<meta\b/.test(s)&&/(?:name="description"|property="og:(?:title|description|image:alt)")/.test(s))s=s.replace(/content="([^"]*)"/,(a,v)=>`content="${map.get(norm(v))??v}"`);
   return s;
  }
  if(skip||!map.has(norm(s)))return s;
  return s.replace(/\S[\s\S]*\S|\S/,map.get(norm(s)));
 });
 html=html.replace('lang="pt-BR"','lang="en-US"').replaceAll('content="pt_BR"','content="en_US"');
 html=html.replace(/<code>([^<]*)<\/code>/g,(m,s)=>`<code>${normalizedCode(s)}</code>`).replace(/<\/code>\s+([.,;:])/g,'</code>$1');
 const url=new URL(file==='index.html'?'':file.replace('index.html',''),'https://caayu.github.io/portfolio/').href;
 html=html.replaceAll(url,url.replace('/portfolio/','/portfolio/en/'));
 const dest=`en/${file}`,base=path.posix.dirname(file),destbase=path.posix.dirname(dest);
 function relative(v,attr){
  if(/^(?:[a-z]+:|\/|#)/i.test(v))return v;
  const [p,...suffix]=v.split(/(?=[?#])/);const resolved=path.posix.normalize(path.posix.join(base,p));
  let target=resolved;
  if(attr==='href'&&!/\.(?:css|svg|png|jpg|webp|md|json|pdf)(?:$|[?#])/.test(p)&&!resolved.startsWith('docs/'))target='en/'+resolved;
  let r=path.posix.relative(destbase,target)||'./';if(p.endsWith('/')&&!r.endsWith('/'))r+='/';return r+suffix.join('');
 }
 html=html.replace(/\b(href|src)="([^"]+)"/g,(a,k,v)=>`${k}="${relative(v,k)}"`);
 html=html.replace(/srcset="([^"]+)"/g,(a,v)=>`srcset="${v.split(',').map(x=>{const [p,...d]=x.trim().split(/\s+/);return [relative(p,'src'),...d].join(' ');}).join(', ')}"`);
 if(file==='lab/toroidal-knot/index.html')html=html.replace(/((?:curve|tube|halftone)(?:-mobile)?\.svg)(?=["\s])/g,'$1#en');
 await fs.mkdir(path.dirname(`${root}/${dest}`),{recursive:true});await fs.writeFile(`${root}/${dest}`,html);
}
if(process.argv[2]==='extract')for(const file of pages){const entries=chunks(source(file));console.log('\nFILE '+file+' '+entries.length);entries.forEach((s,i)=>console.log(i+' '+s));}
if(process.argv[2]==='build')for(const file of process.argv.slice(3).length?process.argv.slice(3):pages)await translate(file);
