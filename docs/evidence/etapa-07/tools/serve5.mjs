import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';
const [,,dir,port,delay='100']=process.argv,root=path.resolve(dir);
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf','.md':'text/plain; charset=utf-8','.json':'application/json'};
http.createServer((q,r)=>{
 let p=decodeURIComponent(new URL(q.url,'http://x').pathname);
 if(!p.startsWith('/portfolio/')){r.writeHead(404);return r.end();}
 p=p.slice('/portfolio/'.length);if(p.endsWith('/')||!p)p+='index.html';
 const f=path.resolve(root,p);if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end();}
 fs.readFile(f,(e,b)=>setTimeout(()=>{if(e){r.writeHead(404);return r.end();}const ext=path.extname(f),h={'content-type':types[ext]||'application/octet-stream','cache-control':'max-age=600'};
 if(['.html','.css','.js','.svg','.ttf','.md','.json'].includes(ext)&&/gzip/.test(q.headers['accept-encoding']||'')){b=zlib.gzipSync(b);h['content-encoding']='gzip';}h['content-length']=b.length;r.writeHead(200,h);r.end(b);},+delay));
}).listen(+port,()=>console.log('serving /portfolio/',root,port,delay));
