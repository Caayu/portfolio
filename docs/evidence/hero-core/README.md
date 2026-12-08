# Exploração controlada — Núcleo computacional

2026-12-08, America/Sao_Paulo. Branch `feat/portfolio-v2`. Base efetiva `9be044cc5999868320df16de64c52951bde781bb`: os commits de currículo posteriores à Etapa 10 foram preservados por confirmação do proprietário neste chat. Escopo exclusivo do hero PT/EN; sem nova etapa, merge ou publicação.

## Conceito e alternativas

Uma anatomia editorial do software em quatro planos abertos, alinhados ao eixo Z local. A leitura da frente para o fundo é **01 interface → 02 serviços → 03 dados → 04 computação**, materializando “Da interface ao hardware.” Os vazios entre molduras, placas e pequenos volumes permitem ver a estrutura de uma montagem técnica sem representar um equipamento real.

Foram descartados conceitualmente: chip monolítico (literal e genérico); cubo luminoso (camadas indistintas); dashboard volumétrico (redundante com as interfaces dos projetos); objeto realista (incompatível com a impressão gráfica da página). São alternativas de direção, sem alegação de protótipos implementados. O nó toroidal continua integralmente no laboratório, agora acessível pelo link “Estudo do nó toroidal”.

## Estrutura

| Camada | Vocabulário visual |
| --- | --- |
| Interface | Moldura vazada, hierarquia de barras, viewport e grade fina |
| Serviços | Três módulos independentes ligados por um barramento |
| Dados | Cinco lâminas paralelas, marcações e trilha de índice |
| Computação | Nove volumes internos em uma malha aberta 3 × 3 |

As quatro camadas têm o mesmo chassi e pontos de registro lima. Conectores de alinhamento atravessam os intervalos, terminando antes das placas. São 77 paralelepípedos procedurais, 462 faces quadrangulares e 43 polilinhas. Nenhum modelo, biblioteca 3D ou asset de geometria importado.

## Matemática e renderização

Os planos ficam em `z = (1,5 − i) × g`, com `i ∈ {0,1,2,3}` e `g = 1,4` no explodido ou `0,34` no compacto. A estrutura XY é idêntica nos dois arranjos. Molduras são quatro barras; volumes são oito vértices e seis faces. A construção é determinística, sem aleatoriedade.

Projeção ortográfica própria: rotação Y com `yaw − 0,24`, depois X com `pitch + 0,18`; composição oblíqua residual de `0,98` e `0,2`, escala 54 e centro `(325,209)`. Os offsets editoriais são locais ao novo módulo e não alteram a projeção do nó toroidal. Faces e trilhas são ordenadas pela profundidade média (algoritmo do pintor); normais vêm do produto vetorial das arestas transformadas. A iluminação é heurística, limitada a `[0,1]`, sem modelo físico.

Uma passagem de pixels em uma região 360 × 360 aplica a retícula de passo 5, com linhas alternadas deslocadas 2,5 pixels. A esfera que engloba a geometria prova que qualquer rotação cabe nessa região. A normal determina o tom e, indiretamente, o raio do ponto. Tinta dos contornos e conectores lima são preservados. O contraste e a espessura dos contornos mantêm a leitura em tamanhos menores. A primeira abordagem com CanvasPattern por face foi descartada após medir cerca de 124 ms/desenho; a passagem única resolveu esse gargalo.

## Modos e infraestrutura

- **Retícula / Halftone**: principal, explodido com impressão magenta.
- **Explodido / Exploded**: mesmos planos, superfícies tonais sem pontos.
- **Compacto / Compact**: menor distância Z, com retícula.
- **Malha / Wireframe**: contornos e linhas estruturais, faces ocultas preenchidas em preto.

`nucleo-core.js` usa o hook `construction` de `malha-core.js`. Moldura, anéis, registros, desalinhamento de impressão, estado de câmera, agrupamento de eventos em requestAnimationFrame e binding de mouse/touch/teclado são os aprovados. `malha-core.js`, `malha.js` e os dois laboratórios não foram editados. O renderer compartilhado ainda instancia a pequena geometria toroidal interna, não desenhada no hero; essa alocação única foi mantida para evitar uma alteração transversal no laboratório.

Não há loop de animação nem movimento automático. Um redraw ocorre só por interação e é agrupado no próximo frame. Setas giram, Home e o botão restauram a orientação e preservam o modo selecionado. Touch mantém `pan-y`: gesto horizontal gira; gesto vertical pode ser cancelado pelo navegador para rolar a página. Reduced motion não exige uma animação alternativa.

Fallback estático WebP 620 × 430, 55.334 bytes, exportado do próprio Canvas 2D na pose inicial, qualidade 0,9. Funciona sem JavaScript, quando o módulo é bloqueado e quando Canvas 2D não está disponível. A compressão com perdas pode produzir pequenas diferenças de pixels em relação ao canvas vivo. A imagem social aprovada foi preservada, incluindo seu texto alternativo, pois não faz parte desta exploração.

## Evidências e reprodução

Os scripts em `tools/` usam as dependências de auditoria já existentes em `.audit-tools` na pasta pai, sem adição ao runtime. Criar `hero-baseline/` na pasta pai a partir de um `git archive` da base efetiva acima. Executar a partir da pasta pai do checkout:

```text
node github-pages/docs/evidence/hero-core/tools/preview.mjs
node --test github-pages/docs/evidence/hero-core/tools/math.test.mjs github-pages/docs/evidence/etapa-09/tools/math.test.mjs
node github-pages/docs/evidence/hero-core/tools/checks.mjs
node github-pages/docs/evidence/hero-core/tools/benchmark.mjs
node github-pages/docs/evidence/hero-core/tools/lighthouse.mjs
node github-pages/docs/evidence/hero-core/tools/report.mjs
```

Lighthouse deve rodar sozinho, depois dos outros scripts de navegador. A matriz e os microbenchmarks ficam em [checks.json](checks.json); as medições independentes de Lighthouse em [lighthouse/lighthouse-compare.json](lighthouse/lighthouse-compare.json). Capturas dos quatro modos e dos heros ficam em [screens](screens/).

## Validação funcional e visual

- 20 casos: PT/EN × JS ligado/desligado × 1920 × 1080, 1440 × 900, 768 × 1024, 390 × 844 e 320 × 568. Sem overflow horizontal, controles sobrepostos, controles fora do hero, imagens quebradas, âncoras ausentes, erros/avisos de console ou falhas de recursos.
- Teclado: foco visível no canvas, Tab na ordem dos quatro modos, Enter e `aria-pressed`, setas, Home, restauração por botão e preservação do modo. Quatro imagens distintas nos quatro modos. Mouse: arraste e reset. Touch nativo emulado por CDP: gesto horizontal gira, vertical rola, cancelamento libera o arraste.
- Reduced motion ligado/desligado: interações funcionais; nenhum RAF agendado nem mudança de pixels durante 400 ms em repouso. Todos os contextos gráficos solicitados são `2d`.
- Sem JS, módulo bloqueado e Canvas indisponível: fallback visível e controles indisponíveis ocultos. Os dois últimos cenários simulam falhas deliberadas, separadamente da matriz de console limpo.
- 50 comparações das cinco seções restantes da home (projetos, experiência, tecnologias, contato e rodapé), nos dois idiomas e cinco tamanhos: DOM e dimensões idênticos. Capturas isolam a seção na mesma origem e removem hover/foco transitório; 48 são pixel a pixel iguais e duas têm diferença residual em menos de 0,003% dos pixels, erro médio por canal inferior a 0,000008/255. A nova legenda pode aumentar a altura do hero e deslocar verticalmente as seções seguintes; sua composição interna foi preservada.
- Laboratórios PT/EN: canvas inicial idêntico à base. `git diff` confirma os arquivos do laboratório, o renderer toroidal e todos os estudos de caso intactos. Os currículos da Etapa 11 permanecem intactos.
- 12 testes matemáticos aprovados: nove existentes do toroidal e três novos, cobrindo determinismo, faces não degeneradas, limites sob rotação, região de retícula e paridade de topologia entre montagens.

## Custo do renderer

[Benchmark isolado](renderer-performance.json): Chrome 158/Windows, Canvas 620 × 430, cinco aquecimentos e 60 amostras por modo, sem throttling. Inclui desenho e leitura síncrona de um pixel para sincronizar o trabalho do canvas; não mede apresentação no monitor.

| Objeto / modo | Mediana | p95 |
| --- | ---: | ---: |
| Nó toroidal / retícula (base) | 10,0 ms | 11,5 ms |
| Nó toroidal / malha (base) | 7,8 ms | 8,9 ms |
| Núcleo / retícula | 3,9 ms | 4,3 ms |
| Núcleo / explodido | 3,0 ms | 3,4 ms |
| Núcleo / compacto | 3,4 ms | 5,1 ms |
| Núcleo / malha | 2,9 ms | 3,1 ms |

A retícula principal reduz a mediana de desenho em aproximadamente 61% nessa máquina. Em repouso, nenhum frame é solicitado. O fallback cresce 34.389 bytes sobre o PNG anterior; isso é contabilizado também no Lighthouse. A home carrega dois módulos específicos pequenos e mantém o renderer compartilhado, sem dependências novas.

## Lighthouse antes/depois

24 execuções: base e candidato × PT/EN × mobile/desktop × três repetições. Mesmo Chrome e Lighthouse 13.7, servidor com gzip e atraso de resposta de 100 ms; perfis padrão e throttling simulado iguais aos das etapas aprovadas. Execução isolada, sem testes de navegador concorrentes. [Resumo verificável](metrics.json) e [relatórios completos](lighthouse/lighthouse-compare.json).

Na versão final, os mínimos de **Performance, Acessibilidade, Boas práticas e SEO são 100/100/100/100**. Zero avisos nas 24 execuções. CLS máximo final `0,016917`.

| Página / perfil | LCP mediano antes → depois | CLS mediano antes → depois | TBT mediano antes → depois |
| --- | ---: | ---: | ---: |
| PT mobile | 1,354 → 1,507 s | 0,005750 → 0,005750 | 12,0 → 9,6 ms |
| PT desktop | 0,494 → 0,540 s | 0,019415 → 0,010182 | 0 → 0 ms |
| EN mobile | 1,355 → 1,498 s | 0,016833 → 0,016917 | 16 → 0 ms |
| EN desktop | 0,501 → 0,576 s | 0,008402 → 0,009512 | 0 → 0 ms |

Transferência observada aumenta cerca de 37,4 KB por página, incluindo o novo fallback e módulos. LCP aumenta aproximadamente 144–153 ms no mobile e 46–75 ms no desktop; não se alega melhora de carregamento. O renderer fica mais barato e os quatro scores permanecem em 100. O FCP mediano mobile fica em 0,973–0,979 s e desktop em 0,414–0,416 s. Medições locais não representam tráfego de produção.

## Arquivos

Runtime: `index.html`, `en/index.html`, `style.css` (seletores do novo hero), `nucleo.js` (integração), `nucleo-core.js` (geometria e desenho) e `assets/nucleo-computacional.webp` (fallback). Documentação, scripts de auditoria, métricas e capturas exclusivamente em `docs/evidence/hero-core/`.

## Limitações

Objeto simbólico; não simula arquitetura, fluxo de execução nem hardware físico. Painter por profundidade média pode produzir ambiguidades em poses extremas, especialmente na montagem compacta; não há z-buffer, transparência física nem interseção precisa. O modo estrutural usa ocultação opaca, não raio X. Os índices numerados giram com as camadas e podem se aproximar em algumas poses; a sequência textual permanece sempre disponível.

Canvas de resolução fixa preserva a impressão gráfica e o custo previsível, sem adaptação a devicePixelRatio. Benchmark em Chrome headless/Windows e touch emulado não certificam dispositivos físicos, outros motores, leitor de tela ou tempo de apresentação da GPU. As medições do renderer cobrem JavaScript e comandos Canvas, não latência completa de apresentação.
