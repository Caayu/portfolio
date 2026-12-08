# Performance — Etapa 09

Baseline anterior ao candidato em [baseline.json](baseline.json). Ensaio inicial em [performance-exploratory.json](performance-exploratory.json); repetição posterior e tabelas abaixo em [performance.json](performance.json). Nenhuma otimização adicional foi incorporada ao runtime. A extração foi necessária para compartilhar o algoritmo, sem alegação de speedup.

## Ambiente e protocolo

AMD Ryzen 7 5800X, 8 núcleos/16 lógicos, 34.280.906.752 bytes de RAM reportados pelo SO, Windows 10.0.26300 x64, Node 24.12.0, Chrome 158.0.8127.108 headless. GPU física não identificada; não inferir aceleração efetiva. Flags padrão no microbenchmark, sem --disable-gpu. Viewport 1440 × 900, DPR 1, canvas 620 × 430, região 360 × 360, malha 96 × 18. O JSON posterior inclui SHA-256 do núcleo normalizado para LF.

performance.now(); 60 desenhos de aquecimento e 300 amostras por condição. Sessenta orientações reproduzíveis: yaw = −0,34 + n × 0,047; pitch = 0,65 + sin(n × 0,21) × 0,7; n = 0…59. Retícula e Malha separadas. Três blocos com ordem base/compartilhado/cache; cache/compartilhado/base; compartilhado/base/cache. Nearest rank para P50/P95/P99. Sem throttling de CPU no microbenchmark.

Tempos totais são de passagens sem timers internos. Instrumentação por estágio é outra passagem, com overhead por face e resolução observada de aproximadamente 0,1 ms. Zero medido em uma etapa curta não significa trabalho gratuito. Caminhos incluem normais, luz, estilos e comandos. Rasterização mede a submissão de fill/stroke; getImageData pode aguardar rasterização anterior; putImageData e composição podem submeter trabalho assíncrono. Não somar percentis nem interpretar draw como latência até o monitor ou converter valores em FPS reais.

## Baseline real

Primeira coleta, antes do ensaio do cache, 300 amostras sem instrumentação interna por modo:

| Modo / draw síncrono | P50 ms | P95 ms | P99 ms |
| --- | --- | --- | --- |
| Retícula | 7,10 | 9,00 | 9,70 |
| Malha | 6,00 | 7,20 | 8,90 |

## Comparação posterior

Percentis dos 900 tempos agrupados por variante/modo, e não medianas de percentis:

| Variante | Modo | P50 ms | P95 ms | P99 ms |
| --- | --- | --- | --- | --- |
| Base 072e95c | Retícula | 7,20 | 11,70 | 12,30 |
| Compartilhado entregue | Retícula | 7,10 | 11,70 | 12,80 |
| Cache experimental, descartado | Retícula | 6,70 | 11,00 | 11,80 |
| Base 072e95c | Malha | 8,80 | 9,90 | 10,10 |
| Compartilhado entregue | Malha | 8,60 | 9,60 | 9,90 |
| Cache experimental, descartado | Malha | 8,60 | 9,50 | 9,70 |

Cada célula abaixo é P50 / P95 / P99 em ms de 300 amostras. Os blocos são preservados para expor a variação:

| Bloco | Base Retícula | Compartilhado Retícula | Cache Retícula | Base Malha | Compartilhado Malha | Cache Malha |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 7,40 / 11,90 / 12,30 | 7,20 / 12,40 / 13,20 | 6,70 / 10,90 / 11,30 | 9,40 / 9,90 / 10,10 | 9,10 / 9,70 / 9,90 | 9,00 / 9,50 / 9,60 |
| 2 | 6,70 / 8,30 / 11,10 | 6,90 / 11,30 / 11,80 | 6,70 / 11,60 / 12,00 | 5,60 / 6,90 / 7,60 | 9,00 / 9,60 / 10,00 | 9,10 / 9,60 / 9,80 |
| 3 | 7,30 / 11,80 / 12,50 | 7,10 / 9,60 / 12,20 | 6,60 / 8,80 / 10,40 | 9,20 / 10,00 / 10,30 | 5,80 / 6,50 / 7,30 | 5,40 / 6,40 / 8,10 |

**Limitação experimental:** não foi imposto isolamento de carga na primeira comparação. Na repetição, as verificações principais e o Lighthouse já haviam terminado, mas houve um diagnóstico adicional de interação no mesmo computador. Os dois ensaios são exploratórios; não representam carga isolada. Agendamento, GC, energia, backend e trabalho externo não foram controlados. A grande variação da Malha, na qual o cache não executa, é um controle negativo que impede atribuir toda diferença ao candidato ou à extração. Não foi escolhida apenas a execução favorável.

## Instrumentação por estágio

300 amostras por modo; P50 / P95 / P99 em ms. A base vem da primeira coleta e o compartilhado da repetição: são diagnósticos separados, sujeitos às condições acima.

| Estágio | Base Retícula | Base Malha | Compartilhado Retícula | Compartilhado Malha |
| --- | --- | --- | --- | --- |
| Transformar vértices | 0,00 / 0,10 / 0,30 | 0,00 / 0,10 / 0,10 | 0,00 / 0,10 / 0,30 | 0,00 / 0,10 / 0,10 |
| Ordenar faces | 0,30 / 0,50 / 1,50 | 0,30 / 0,40 / 0,70 | 0,30 / 0,60 / 1,50 | 0,20 / 0,40 / 0,70 |
| Normais, luz, estilos e caminhos | 2,30 / 3,80 / 4,50 | 1,70 / 3,00 / 3,90 | 2,20 / 4,60 / 5,20 | 1,50 / 2,50 / 2,80 |
| Chamadas fill/stroke | 0,80 / 1,40 / 1,80 | 0,90 / 1,70 / 2,00 | 0,80 / 1,50 / 2,20 | 0,80 / 1,50 / 1,70 |
| getImageData | 3,70 / 6,00 / 7,10 | 0,00 / 0,00 / 0,00 | 3,60 / 6,70 / 7,00 | 0,00 / 0,00 / 0,00 |
| Processar retícula | 0,70 / 0,90 / 1,00 | 0,00 / 0,00 / 0,00 | 0,70 / 0,90 / 1,00 | 0,00 / 0,00 / 0,00 |
| putImageData | 0,00 / 0,10 / 0,10 | 0,00 / 0,00 / 0,00 | 0,00 / 0,10 / 0,10 | 0,00 / 0,00 / 0,00 |
| Composição | 0,20 / 0,30 / 0,40 | 4,30 / 6,50 / 7,50 | 0,20 / 0,30 / 0,40 | 3,70 / 6,10 / 6,50 |

A leitura concentra sincronização na Retícula; na Malha, ela pode aparecer na composição. Não interpretar o tempo de fill/stroke como todo o trabalho interno da rasterização.

## Hipóteses e decisão

- **Pré-cálculo ensaiado:** Uint8Array de 129.600 bytes guarda quatro vezes a distância quadrática à célula, exata em quartos de unidade. A variante foi comparada pixel a pixel nas 60 poses; todas iguais. Na repetição, o kernel passa de 0,70 / 0,90 / 1,00 para 0,40 / 0,50 / 0,70 ms. A mediana total também diminui nos três blocos posteriores, mas P95/P99 pioram no bloco 2 e o controle Malha é instável. O ensaio anterior teve regressão total no terceiro bloco. **Descartado para esta entrega:** não se demonstrou benefício estável de cauda sob carga controlada; setup/memória extras ficam fora de draw. Isso não prova ausência de benefício em outro ensaio.
- **Buffers/typed arrays e registros de ordenação:** alocações foram identificadas por inspeção. Float32 mudaria precisão; Float64 persistente e sort reutilizado alterariam o acesso aos dados. Não ensaiados nem apresentados como otimizações comprovadas; sem reescrita do renderizador.
- **Normais pré-computadas:** exigiriam preservar a convenção híbrida, a escala residual no plano e a aproximação dos quads não planares. Sem ensaio causal, não adotadas.
- **ImageData persistente:** getImageData cria seu próprio buffer; uma cópia extra não elimina a leitura. Não acrescentada.
- **Trabalho já evitado:** geometria e camada fixa preparadas uma vez, redesenho sob demanda e um RAF pendente. Preservados, sem atribuir ganho novo a recursos da base.

## DPR e nitidez

300 amostras por condição. Desktop 1440 × 900 e mobile 390 × 844 são emulação no mesmo Ryzen, não hardware mobile. DPRs executados sequencialmente; diferenças não demonstram vantagem causal de uma densidade.

| DPR | Largura CSS | Retícula P50 / P95 / P99 ms | Malha P50 / P95 / P99 ms |
| --- | --- | --- | --- |
| 1 | 1440 | 7,10 / 9,00 / 10,20 | 5,50 / 6,30 / 6,70 |
| 1 | 390 | 6,80 / 7,90 / 8,40 | 6,00 / 9,30 / 10,40 |
| 2 | 1440 | 6,90 / 8,30 / 10,30 | 5,80 / 6,50 / 7,00 |
| 2 | 390 | 6,80 / 8,00 / 9,30 | 5,60 / 6,50 / 8,50 |
| 3 | 1440 | 6,70 / 8,10 / 10,90 | 6,00 / 7,20 / 8,40 |
| 3 | 390 | 6,90 / 8,30 / 9,90 | 5,50 / 6,40 / 6,90 |

O bitmap permanece 620 × 430 nos três DPRs, com o mesmo hash inicial nos dois tamanhos testados. Células continuam com cinco pixels; não há multiplicação por DPR². Capturas dpr-* mostram a mesma frequência do padrão, redução fracionária/suavização no mobile e ausência de detalhe geométrico extra em telas densas. Não se reivindica nitidez vetorial. Custo do compositor físico não é isolado pelo tempo de draw.

## Lighthouse

Lighthouse 13.7.0, Chrome limpo por execução, headless com --disable-gpu, mobile padrão e desktop padrão. Throttling simulado, servidor local gzip com 100 ms/resposta. Três execuções por página/perfil: 12 ao todo, sem repetir estudos existentes. Método distinto do microbenchmark. [Resumo](lighthouse-compare.json) e relatórios lh-*.json preservados.

| Página / perfil | Performance mediana | A11y / boas práticas / SEO | CLS mediano | LCP mediano ms | TBT mediano ms |
| --- | --- | --- | --- | --- | --- |
| Home mobile | 100 | 100 / 100 / 100 | 0,000000 | 1257 | 31,3 |
| Home desktop | 100 | 100 / 100 / 100 | 0,009843 | 487 | 0,0 |
| Laboratório mobile | 100 | 100 / 100 / 100 | 0,010793 | 1105 | 9,5 |
| Laboratório desktop | 100 | 100 / 100 / 100 | 0,018808 | 447 | 0,0 |

Performance 99–100, demais categorias 100 nas 12 execuções, CLS máximo 0,019915; sem run warnings. Todas cumprem P ≥ 95 e CLS < 0,05. São resultados locais, sem garantia de campo. A home mobile varia mais que a baseline histórica da Etapa 08; não declarar melhoria de carregamento pela modularização.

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
