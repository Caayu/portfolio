import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';
// Servidor estático com gzip e latência uniforme por resposta (aproxima CDN/RTT); sem tratamento especial por tipo de arquivo.
const [,,dir,port,delay='100']=process.argv;const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf'};
const gz=new Set(['.html','.css','.js','.svg','.ttf']);
http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(dir,p);const ext=path.extname(f);
fs.readFile(f,(e,b)=>{setTimeout(()=>{if(e){r.writeHead(404);return r.end();}const h={'content-type':types[ext]||'application/octet-stream','cache-control':'max-age=600'};
if(gz.has(ext)&&/gzip/.test(q.headers['accept-encoding']||'')){b=zlib.gzipSync(b);h['content-encoding']='gzip';}h['content-length']=b.length;r.writeHead(200,h);r.end(b);},+delay);});}).listen(+port,()=>console.log('serving',dir,port,delay));
