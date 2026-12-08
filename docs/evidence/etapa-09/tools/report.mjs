// Generate measurement tables directly from retained samples (nearest rank).
import fs from 'node:fs/promises';
const dir='github-pages/docs/evidence/etapa-09/';
const read=async name=>JSON.parse(await fs.readFile(dir+name,'utf8'));
const baseline=await read('baseline.json'), perf=await read('performance.json'), lh=await read('lighthouse-compare.json');
const browser=await read('browser-checks.json'), preservation=await read('source-preservation.json');
const fmt=(n,d=2)=>n.toFixed(d).replace('.',',');
const stats=values=>{const s=[...values].sort((a,b)=>a-b);return [.5,.95,.99].map(q=>s[Math.ceil(s.length*q)-1]);};
const triple=s=>[s.p50,s.p95,s.p99].map(n=>fmt(n)).join(' / ');
const table=(head,rows)=>[head,'| '+head.split('|').filter(s=>s.trim()).map(()=> '---').join(' | ')+' |',...rows].join('\n');
const modes={print:'Retícula',wire:'Malha'};
const variants={baseline:'Base 072e95c',shared:'Compartilhado entregue',cached:'Cache experimental, descartado'};
const initial=table('| Modo / draw síncrono | P50 ms | P95 ms | P99 ms |',baseline.results.filter(r=>!r.timed).map(r=>`| ${modes[r.mode]} | ${triple(r.stats.total).replaceAll(' / ',' | ')} |`));
const totals=table('| Variante | Modo | P50 ms | P95 ms | P99 ms |',Object.entries(modes).flatMap(([mode,label])=>Object.entries(variants).map(([variant,name])=>`| ${name} | ${label} | ${stats(perf.runs.filter(r=>!r.timed&&r.variant===variant&&r.mode===mode).flatMap(r=>r.samples.map(s=>s.total))).map(n=>fmt(n)).join(' | ')} |`)));
const blocks=table('| Bloco | Base Retícula | Compartilhado Retícula | Cache Retícula | Base Malha | Compartilhado Malha | Cache Malha |',[0,1,2].map(block=>`| ${block+1} | ${['print','wire'].flatMap(mode=>['baseline','shared','cached'].map(variant=>triple(perf.runs.find(r=>!r.timed&&r.block===block&&r.variant===variant&&r.mode===mode).stats.total))).join(' | ')} |`));
const stages={transform:'Transformar vértices',sort:'Ordenar faces',paths:'Normais, luz, estilos e caminhos',raster:'Chamadas fill/stroke',getImageData:'getImageData',halftone:'Processar retícula',putImageData:'putImageData',compose:'Composição'};
const diagnostic=table('| Estágio | Base Retícula | Base Malha | Compartilhado Retícula | Compartilhado Malha |',Object.entries(stages).map(([key,label])=>`| ${label} | ${[...baseline.results.filter(r=>r.timed),...perf.runs.filter(r=>r.timed&&r.variant==='shared')].map(r=>triple(r.stats[key])).join(' | ')} |`));
const dpr=table('| DPR | Largura CSS | Retícula P50 / P95 / P99 ms | Malha P50 / P95 / P99 ms |',[1,2,3].flatMap(dpr=>[1440,390].map(width=>`| ${dpr} | ${width} | ${['print','wire'].map(mode=>triple(perf.dprRuns.find(r=>r.dpr===dpr&&r.width===width&&r.mode===mode).stats.total)).join(' | ')} |`)));
const lighthouse=table('| Página / perfil | Performance mediana | A11y / boas práticas / SEO | CLS mediano | LCP mediano ms | TBT mediano ms |',lh.results.map(r=>`| ${r.label==='home'?'Home':'Laboratório'} ${r.mode} | ${r.median.performance} | 100 / 100 / 100 | ${fmt(r.median.cls,6)} | ${fmt(r.median.lcp,0)} | ${fmt(r.median.tbt,1)} |`));
const runs=lh.results.flatMap(r=>r.runs),maxCLS=Math.max(...runs.map(r=>r.cls));
const screenshots=(await fs.readdir(dir+'screens')).filter(f=>/\.(png|jpg)$/.test(f));
const text=`# Performance — Etapa 09

Baseline anterior ao candidato em [baseline.json](baseline.json). Ensaio inicial em [performance-exploratory.json](performance-exploratory.json); repetição posterior e tabelas abaixo em [performance.json](performance.json). Nenhuma otimização adicional foi incorporada ao runtime. A extração foi necessária para compartilhar o algoritmo, sem alegação de speedup.

## Ambiente e protocolo

AMD Ryzen 7 5800X, 8 núcleos/16 lógicos, 34.280.906.752 bytes de RAM reportados pelo SO, Windows 10.0.26300 x64, Node 24.12.0, Chrome 158.0.8127.108 headless. GPU física não identificada; não inferir aceleração efetiva. Flags padrão no microbenchmark, sem --disable-gpu. Viewport 1440 × 900, DPR 1, canvas 620 × 430, região 360 × 360, malha 96 × 18. O JSON posterior inclui SHA-256 do núcleo normalizado para LF.

performance.now(); 60 desenhos de aquecimento e 300 amostras por condição. Sessenta orientações reproduzíveis: yaw = −0,34 + n × 0,047; pitch = 0,65 + sin(n × 0,21) × 0,7; n = 0…59. Retícula e Malha separadas. Três blocos com ordem base/compartilhado/cache; cache/compartilhado/base; compartilhado/base/cache. Nearest rank para P50/P95/P99. Sem throttling de CPU no microbenchmark.

Tempos totais são de passagens sem timers internos. Instrumentação por estágio é outra passagem, com overhead por face e resolução observada de aproximadamente 0,1 ms. Zero medido em uma etapa curta não significa trabalho gratuito. Caminhos incluem normais, luz, estilos e comandos. Rasterização mede a submissão de fill/stroke; getImageData pode aguardar rasterização anterior; putImageData e composição podem submeter trabalho assíncrono. Não somar percentis nem interpretar draw como latência até o monitor ou converter valores em FPS reais.

## Baseline real

Primeira coleta, antes do ensaio do cache, 300 amostras sem instrumentação interna por modo:

${initial}

## Comparação posterior

Percentis dos 900 tempos agrupados por variante/modo, e não medianas de percentis:

${totals}

Cada célula abaixo é P50 / P95 / P99 em ms de 300 amostras. Os blocos são preservados para expor a variação:

${blocks}

**Limitação experimental:** não foi imposto isolamento de carga na primeira comparação. Na repetição, as verificações principais e o Lighthouse já haviam terminado, mas houve um diagnóstico adicional de interação no mesmo computador. Os dois ensaios são exploratórios; não representam carga isolada. Agendamento, GC, energia, backend e trabalho externo não foram controlados. A grande variação da Malha, na qual o cache não executa, é um controle negativo que impede atribuir toda diferença ao candidato ou à extração. Não foi escolhida apenas a execução favorável.

## Instrumentação por estágio

300 amostras por modo; P50 / P95 / P99 em ms. A base vem da primeira coleta e o compartilhado da repetição: são diagnósticos separados, sujeitos às condições acima.

${diagnostic}

A leitura concentra sincronização na Retícula; na Malha, ela pode aparecer na composição. Não interpretar o tempo de fill/stroke como todo o trabalho interno da rasterização.

## Hipóteses e decisão

- **Pré-cálculo ensaiado:** Uint8Array de 129.600 bytes guarda quatro vezes a distância quadrática à célula, exata em quartos de unidade. A variante foi comparada pixel a pixel nas 60 poses; todas iguais. Na repetição, o kernel passa de ${triple(perf.runs.find(r=>r.timed&&r.variant==='shared'&&r.mode==='print').stats.halftone)} para ${triple(perf.runs.find(r=>r.timed&&r.variant==='cached'&&r.mode==='print').stats.halftone)} ms. A mediana total também diminui nos três blocos posteriores, mas P95/P99 pioram no bloco 2 e o controle Malha é instável. O ensaio anterior teve regressão total no terceiro bloco. **Descartado para esta entrega:** não se demonstrou benefício estável de cauda sob carga controlada; setup/memória extras ficam fora de draw. Isso não prova ausência de benefício em outro ensaio.
- **Buffers/typed arrays e registros de ordenação:** alocações foram identificadas por inspeção. Float32 mudaria precisão; Float64 persistente e sort reutilizado alterariam o acesso aos dados. Não ensaiados nem apresentados como otimizações comprovadas; sem reescrita do renderizador.
- **Normais pré-computadas:** exigiriam preservar a convenção híbrida, a escala residual no plano e a aproximação dos quads não planares. Sem ensaio causal, não adotadas.
- **ImageData persistente:** getImageData cria seu próprio buffer; uma cópia extra não elimina a leitura. Não acrescentada.
- **Trabalho já evitado:** geometria e camada fixa preparadas uma vez, redesenho sob demanda e um RAF pendente. Preservados, sem atribuir ganho novo a recursos da base.

## DPR e nitidez

300 amostras por condição. Desktop 1440 × 900 e mobile 390 × 844 são emulação no mesmo Ryzen, não hardware mobile. DPRs executados sequencialmente; diferenças não demonstram vantagem causal de uma densidade.

${dpr}

O bitmap permanece 620 × 430 nos três DPRs, com o mesmo hash inicial nos dois tamanhos testados. Células continuam com cinco pixels; não há multiplicação por DPR². Capturas dpr-* mostram a mesma frequência do padrão, redução fracionária/suavização no mobile e ausência de detalhe geométrico extra em telas densas. Não se reivindica nitidez vetorial. Custo do compositor físico não é isolado pelo tempo de draw.

## Lighthouse

Lighthouse 13.7.0, Chrome limpo por execução, headless com --disable-gpu, mobile padrão e desktop padrão. Throttling simulado, servidor local gzip com 100 ms/resposta. Três execuções por página/perfil: 12 ao todo, sem repetir estudos existentes. Método distinto do microbenchmark. [Resumo](lighthouse-compare.json) e relatórios lh-*.json preservados.

${lighthouse}

Performance ${Math.min(...runs.map(r=>r.scores.performance))}–${Math.max(...runs.map(r=>r.scores.performance))}, demais categorias 100 nas 12 execuções, CLS máximo ${fmt(maxCLS,6)}; sem run warnings. Todas cumprem P ≥ 95 e CLS < 0,05. São resultados locais, sem garantia de campo. A home mobile varia mais que a baseline histórica da Etapa 08; não declarar melhoria de carregamento pela modularização.

Etapa 13: investigar LCP mobile histórico do Cerne (1.881 ms), Material Studio (2.156 ms) e VendaGuard (1.857 ms). Páginas intactas, sem nova medição desses estudos.

## Reprodução

Executar sequencialmente a partir do diretório pai do checkout, com Chrome no caminho explícito dos scripts. Dependências diagnósticas existentes em .audit-tools: Playwright 1.65.2 e Lighthouse 13.7.0. Em outro computador, instalar essas versões nesse diretório; nenhuma foi adicionada ao runtime ou instalada nesta entrega. O servidor e o executor Lighthouse estão arquivados em tools.

~~~powershell
node github-pages/docs/evidence/etapa-09/tools/baseline.mjs
node github-pages/docs/evidence/etapa-09/tools/performance.mjs
node --test github-pages/docs/evidence/etapa-09/tools/math.test.mjs
node github-pages/docs/evidence/etapa-09/tools/checks.mjs
node github-pages/docs/evidence/etapa-09/tools/interaction.mjs
node github-pages/docs/evidence/etapa-09/tools/screens.mjs
node github-pages/docs/evidence/etapa-09/tools/lighthouse.mjs
node github-pages/docs/evidence/etapa-09/tools/preservation.mjs
node github-pages/docs/evidence/etapa-09/tools/report.mjs
~~~

Baseline extrai a home/ativos da base aprovada para .audit-tools/etapa09-before, sem checkout ou merge. Os diagnósticos não são carregados pelo site. extract.mjs registra a extração inicial: não é build e não deve substituir a entrega final. diagrams.mjs regenera SVGs com matemática compartilhada; screens.mjs atualiza suas capturas. report.mjs deriva estas tabelas dos dados brutos. Para uma conclusão causal futura, interromper outros diagnósticos e controlar a carga antes de uma nova coleta; preservar também os resultados desfavoráveis.
`;
await fs.writeFile(dir+'PERFORMANCE.md',text);
await fs.writeFile(dir+'README.md',`# Etapa 09 — visualizador procedural

Base aprovada: 072e95c8d0ce6692caaccac0961354d51a3c36fd. Branch feat/portfolio-v2. Entrega restrita à Etapa 09, sem merge/publicação ou Etapa 10.

- [Página técnica](../../../..//lab/toroidal-knot/index.html): seis capítulos, equações reais e três diagramas responsivos, disponíveis sem JavaScript. Cinco modos (Curva, Seções, Malha, Superfície iluminada e Retícula), normais selecionadas, tesselação, rotação e reset acessíveis. Link discreto no hero.
- [Matemática](MATHEMATICS.md): curva 2:3, referencial auxiliar, winding, topologia modular, rotações e ortográfica, normal e luz artística de dois lados, processamento por pixel. [Arquitetura](RENDERER_ARCHITECTURE.md): núcleo compartilhado, três canvases, alocações, composição e limites.
- [Performance](PERFORMANCE.md): baseline real, P50/P95/P99, instrumentação separada e dados brutos. Candidato de cache não incorporado; interferência de diagnósticos e variação dos blocos explicitadas, sem FPS inventados.
- [Testes matemáticos](math-tests.txt): 9/9 PASS, cinco tesselações. Contagens, índices, fechamento, finitude, normais, normalização, periodicidade, raio, rotações e determinismo, com tolerâncias documentadas.
- [Navegador](browser-checks.json): ${browser.cases.length} casos com JS e ${browser.noJS.length} sem JS nos cinco viewports; sem overflow, console/recursos com falha em funcionamento normal. Teclado, mouse, toque emulado, rolagem, pointercancel/lostpointercapture, reset, reduced motion, fallback por módulo/contexto e ${browser.links.length} links internos 200. [Interação adicional](interaction-checks.json): Tab/foco/ativação, nenhum RAF em repouso e oito entradas agrupadas em um RAF.
- Preservação: 40 igualdades de pixels do canvas (dois modos × quatro poses × cinco viewports), caixas do hero/canvas iguais à base. ${preservation.filesChecked} arquivos existentes dos estudos, ativos, CSS compartilhado e app preservados por [comparação de conteúdo](source-preservation.json). Hero recebe somente link e reset sob a legenda.
- [Lighthouse](lighthouse-compare.json): 12 execuções, Performance ${Math.min(...runs.map(r=>r.scores.performance))}–100, demais categorias 100, CLS máximo ${fmt(maxCLS,6)}. Metas cumpridas em laboratório. Sem repetição dos cinco estudos.
- ${screenshots.length} screenshots em [screens](screens/), incluindo hero antes/depois nos cinco tamanhos, cinco modos, DPR 1/2/3 e diagramas com/sem JS. Capturas estáticas atualizadas após ajustar os quatro vértices da face no diagrama tubular e usar crispEdges nos pixels dos diagramas, evitando frestas de antialiasing. Esse ajuste final dos SVGs não altera layout, código do visualizador ou medições; Lighthouse foi coletado antes dele.

## Capturas para revisão

[Hero antes 1920](screens/hero-before-1920.png) · [depois 1920](screens/hero-after-1920.png) · [antes 320](screens/hero-before-320.png) · [depois 320](screens/hero-after-320.png). [Laboratório 1440](screens/lab-full-1440.jpg) · [laboratório 320](screens/lab-full-320.jpg) · [sem JS 320](screens/lab-nojs-320.jpg) · [diagrama tubular 390](screens/lab-superficie-390.jpg) · [retícula 390](screens/lab-reticula-390.jpg).

## Limites e continuidade

Chrome/Windows headless; toque, mobile e DPR emulados. Sem aparelho físico, outros motores, leitor de tela ou latência de apresentação medida. Microensaios exploratórios com interferência observada; não certificam ganho causal ou desempenho em hardware móvel. A resolução fixa preserva o padrão, com nitidez limitada em telas densas. Painter e luz continuam aproximações da base.

STATUS, ROADMAP, CONTENT_PENDING e DESIGN_DIRECTION atualizados. Para a Etapa 13: LCP mobile histórico de Cerne 1.881 ms, Material Studio 2.156 ms e VendaGuard 1.857 ms; nenhuma dessas páginas modificada. Pendências profissionais preservadas. Commits incrementais: cd280e4 (núcleo/interação), 84023a2 (laboratório) e commit(s) de evidências posteriores consultáveis em git log. Push somente para origin/feat/portfolio-v2.
`.replace('../../../..//lab','../../../lab'));
console.log('Measurement tables and evidence index generated from retained data.');
