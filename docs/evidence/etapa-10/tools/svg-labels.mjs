// Two text vocabularies, one set of geometry per diagram. #en selects English.
import fs from 'node:fs/promises';
import {source,root} from './translate.mjs';
const labels={
 '01 / cos(2t): duas voltas':'01 / cos(2t): two turns',
 '02 / sin(3t): três ciclos':'02 / sin(3t): three cycles',
 '03 / C(t) no espaço':'03 / C(t) in space',
 'Projeção inicial da curva real':'Actual curve: initial projection',
 '01 / Direção local':'01 / Local direction',
 'T: diferença normalizada':'T: normalized difference',
 '02 / Plano transversal':'02 / Cross-sectional plane',
 '03 / Vértices → faces':'03 / Vertices → faces',
 'Costura: (i + 1) mod seções':'Seam: (i + 1) mod sections',
 'Intensidade q = 0,15':'Intensity q = 0.15',
 'Intensidade q = 0,50':'Intensity q = 0.50',
 'Intensidade q = 0,90':'Intensity q = 0.90',
 'Máscara de pontos':'Dot mask',
 'Paleta magenta':'Magenta palette'
};
for(const name of ['curve','tube','halftone'])for(const mobile of [false,true]){
 const f=`lab/toroidal-knot/${name}${mobile?'-mobile':''}.svg`;
 let s=source(f).replace('<svg ','<svg id="en" ');
 s=s.replace('</style>', '.en{display:none}:root:target .pt{display:none}:root:target .en{display:inline}</style>');
 s=s.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g,(m,a,t,b)=>labels[t]?`${a}<tspan class="pt" xml:lang="pt-BR">${t}</tspan><tspan class="en" xml:lang="en-US">${labels[t]}</tspan>${b}`:m);
 await fs.writeFile(`${root}/${f}`,s);
}
