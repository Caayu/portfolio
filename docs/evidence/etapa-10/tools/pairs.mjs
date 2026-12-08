import fs from 'node:fs/promises';
import path from 'node:path';
import {root,pages} from './translate.mjs';
const origin='https://caayu.github.io/portfolio/';
for(const file of process.argv.slice(2).length?process.argv.slice(2):pages) {
 const slug=file.replace(/index.html$/,'');
 for(const en of [false,true]) {
  const f=(en?'en/':'')+file;let html=await fs.readFile(`${root}/${f}`,'utf8');
  html=html.replace(/<(?:script|link)\b[^>]*>/g,tag=>tag.replace(/((?:style\.css|app\.js|lab\.js))(?:\?[^"\s]*)?(?=")/g,'$1?v=i18n-10'));
  html=html.replace(/(href="https:[^"]+)\?v=i18n-10"/g,'$1"');
  if(html.includes('class="language-switch"')){
   if(!html.includes('property="og:image:alt"')){
    html=html.replace('</head>',`<meta property="og:image:alt" content="${html.match(/<img\b[^>]*\balt="([^"]+)"/)?.[1]||'Caayu'}" />\n</head>`);
   }
   await fs.writeFile(`${root}/${f}`,html);
   continue;
  }
  const dir=path.posix.dirname(f),rel=t=>path.posix.relative(dir,t)||'./';
  const link=(lang,current)=>`<a href="${rel((lang==='en'?'en/':'')+file)}" lang="${lang==='en'?'en-US':'pt-BR'}" hreflang="${lang==='en'?'en-US':'pt-BR'}"${current?' aria-current="page"':''} aria-label="${lang==='en'?'English':'Português'}${current?(en?' (current language)':' (idioma atual)'):''}">${lang.toUpperCase()}</a>`;
  const selector=`<nav class="language-switch" aria-label="${en?'Language':'Idioma'}">${link('pt',!en)}<span aria-hidden="true">/</span>${link('en',en)}</nav>`;
  if(file==='index.html')html=html.replace('        <nav id="site-nav"',`        ${selector}\n        <nav id="site-nav"`);
  else html=html.replace('</header>',selector+'</header>');
  const alternates=`\n    <link rel="alternate" hreflang="pt-BR" href="${origin+slug}" />\n    <link rel="alternate" hreflang="en-US" href="${origin+'en/'+slug}" />\n    <link rel="alternate" hreflang="x-default" href="${origin+slug}" />\n    <script src="${rel('language.js')}" defer></script>\n`;
  html=html.replace('</head>',alternates+'</head>');
  if(!html.includes('property="og:locale"'))html=html.replace('</head>',`<meta property="og:locale" content="${en?'en_US':'pt_BR'}" />\n</head>`);
  html=html.replace('</head>',`<meta property="og:locale:alternate" content="${en?'pt_BR':'en_US'}" />\n</head>`);
  if(!html.includes('property="og:image:alt"'))html=html.replace('</head>',`<meta property="og:image:alt" content="${html.match(/<img\b[^>]*\balt="([^"]+)"/)?.[1]||'Caayu'}" />\n</head>`);
  html=html.replace(/<script src="([^\"]*app.js[^\"]*)" defer><\/script>/,'<script type="module" src="$1"></script>');
  await fs.writeFile(`${root}/${f}`,html);
 }
}
