import fs from 'node:fs/promises';
import {root,pages} from './translate.mjs';
const base='https://caayu.github.io/portfolio/';
const nodes=pages.flatMap(f=>[false,true].map(en=>{
 const slug=f.replace(/index.html$/,'');
 return `  <url>\n    <loc>${base+(en?'en/':'')+slug}</loc>\n    <xhtml:link rel="alternate" hreflang="pt-BR" href="${base+slug}" />\n    <xhtml:link rel="alternate" hreflang="en-US" href="${base+'en/'+slug}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${base+slug}" />\n  </url>`;
}));
await fs.writeFile(root+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${nodes.join('\n')}\n</urlset>\n`);
