# Etapa 11.1 — Hero Reimagined

Novo hero das homes PT/EN. Desenvolvido em `feat/portfolio-v2` e **publicado em 2026-12-08 por determinação do proprietário** (ver [Publicação](#7-publicação)). A aprovação artística definitiva e o polimento continuam com o proprietário.

- Base: `cde0d54c3945d75ce443c6cc74a9fea528bba7e8` (hero anterior preservado no histórico).
- Data: 2026-12-08 (America/Sao_Paulo).
- Ambiente de todas as medições: Windows 11, Chrome 158 estável do sistema, AMD Ryzen 7 5800X, AMD Radeon RX 7700 XT (ANGLE/Direct3D 11). É uma máquina rápida; ver [Limitações](#limitações).

## 1. Diagnóstico do hero anterior

Investigado antes de qualquer decisão ([dados](before/before-sharpness.json), [capturas](before/)).

| Viewport | Densidade | Bitmap do canvas | Caixa CSS | Pixels do dispositivo por pixel do bitmap |
| --- | --- | --- | --- | --- |
| 1440×900 | 1× | 620×430 | 689,6×478,3 | 1,112 |
| 1440×900 | 2× | 620×430 | 689,6×478,3 | 2,225 |
| 1920×1080 | 1× | 620×430 | 731,2×507,1 | 1,179 |
| 2560×1440 | 1,5× | 620×430 | 731,2×507,1 | 1,769 |
| 390×844 | 3× | 620×430 | — | 1,698 (com proporção 620/390 ≠ 620/430) |

- O canvas era um bitmap fixo de 620×430 reamostrado por fator não inteiro em **todas** as densidades. Não havia um caso nítido.
- Tudo o que parecia "decoração da página" morava dentro desse bitmap: o anel, as cruzes, os traços, a retícula de 5 px, os rótulos de 10 px. Por isso desfocavam juntos.
- Traços de 0,85–1,05 px e uma retícula de 5 px são os elementos que pior sobrevivem a uma reamostragem de 1,1×.
- A imagem estática era um WebP 620×430 com perdas. As fontes eram vetoriais e nítidas: o desfoque não vinha delas nem de escalas CSS.
- Composição: o hero tinha 701 px de altura em 1440×900, o objeto ocupava uma moldura circular que competia com ele, e nada se movia sem o usuário arrastar.

## 2. Três direções exploradas

Estudos de composição renderizados com o renderizador real, não três aplicações ([fonte dos estudos](explorations/mock.html), reproduzível no commit `4e25eba`, anterior à remoção dos ajustes de exploração).

| | A — Pilha | B — Travessia | C — Emblema |
| --- | --- | --- | --- |
| Captura | [A-pilha-1440.png](explorations/A-pilha-1440.png) | [B-travessia-1440.png](explorations/B-travessia-1440.png) | [C-emblema-1440.png](explorations/C-emblema-1440.png) |
| Ideia | Torre axonométrica explodida ao lado de um nome em dois andares; chamadas 01–04 | Os quatro estratos em fila horizontal atravessando um nome em uma linha | Monólito compacto no centro, nome partido em diagonal |
| Assinatura | É o próprio desenho: lê-se de cima (interface) para baixo (hardware) | Vira esquerda → direita; perde o "descer até a máquina" | Os quatro domínios ficam escondidos dentro do bloco |
| Nome | Íntegro e legível | Cortado pela escultura em quatro pontos | Letras encobertas |
| Movimento | Ciclo vertical de requisição, abrir/fechar | Só deslocamento lateral | Só rotação |
| Mobile | A torre continua vertical ao lado do texto | Sem forma viável em 390 px | Viável, mas vira um ícone |
| Custo | Canvas de 60% da largura útil | Canvas da largura inteira | O menor |

**Escolhida: A.** É a única em que a figura *é* a assinatura, o nome fica inteiro, os quatro domínios permanecem distintos em tamanho pequeno e há uma composição mobile natural. B foi descartada pela legibilidade do nome; C, por esconder justamente o que devia mostrar. De B ficou a ideia de a escultura cruzar a tipografia, que virou o "sanduíche" de profundidade do nome.

## 3. O que foi construído

Direção de arte e regras de composição: [DESIGN_DIRECTION.md](../../DESIGN_DIRECTION.md#hero-reimagined--prancha-pilha-etapa-111).

**Arquivos** (tudo novo fica em `hero/`; carregado só pelas homes):

| Arquivo | Papel |
| --- | --- |
| `hero/hero.css` | Composição, tipografia, coreografia de entrada, três layouts (desktop, tablet, mobile) |
| `hero/hero.js` | Integração: detecção de WebGL2, resolução, política de execução, entrada, ponteiro, teclado, controles |
| `hero/core.js` | Câmera, poses, ciclo de requisição, molas, fios das chamadas |
| `hero/sculpture.js` | Escultura procedural: 326 instâncias (294 no mobile) em quatro estratos |
| `hero/renderer.js`, `hero/shaders.js` | Renderizador WebGL2 e shaders GLSL ES 3.00 |
| `hero/math.js` | Matrizes 4×4 e molas, sem alocação por quadro |
| `hero/core-still.webp`, `hero/core-still-640.webp` | Imagem estática gerada pelo próprio renderizador |

**Por que WebGL2 com renderizador próprio.** A direção pede sombra projetada, retícula estável presa às faces, contorno de largura constante e centenas de peças animadas de forma independente em resolução nativa. Em Canvas 2D isso custa ordenação por pintor e rasterização em CPU a cada quadro; em WebGL2 são duas passagens instanciadas (mapa de sombra e cor) com a animação inteira em uniformes. Uma biblioteca 3D traria centenas de KB para usar uma fração: o renderizador tem o que a arte pede e nada mais — dois programas de malha, um de linhas, um mapa de sombra, MSAA do framebuffer padrão. Sem pós-processamento, sem texturas, sem grafo de cena.

**Nitidez.**
- O buffer do canvas é a caixa do elemento em pixels do dispositivo (`devicePixelContentBoxSize` quando confiável, senão CSS × densidade): nenhuma reamostragem pelo compositor.
- Orçamento de 3,6 MP (2,4 MP em telas estreitas). O canvas cobre só o que a cena alcança (60% da largura útil), o que mantém resolução nativa até em 4K com densidade 2×.
- Retícula com antialiasing analítico (`fwidth`) e limite de banda: perto do limite de Nyquist ela se resolve na cobertura média em vez de cintilar. Como é ancorada na face, gira com o objeto e não desliza na tela.
- Contornos de largura constante em pixels; peças finas nunca ficam abaixo de ~1,2 px do dispositivo (imposto no vertex shader). Fios das chamadas alinhados à grade de pixels.
- Nome, legendas, chamadas e marcas de corte são HTML/CSS vetoriais.

**Movimento.** Ciclo de requisição de 11,5 s: interface → serviços → dados → computação, e a resposta de volta. Cada estrato reage quando a requisição chega; um pulso percorre o condutor; a legenda do estrato acende e, na chegada à computação, o ponto final do nome pulsa. Entrada de ≈ 2,3 s que não bloqueia leitura nem links. Detalhes em [DESIGN_DIRECTION.md](../../DESIGN_DIRECTION.md#hero-reimagined--prancha-pilha-etapa-111).

**Interação e alternativas acessíveis.**

| Gesto | Efeito | Equivalente por teclado |
| --- | --- | --- |
| Arrastar a figura | Órbita com inércia; volta sozinha à pose após 2,6 s | Setas; `Home` restaura |
| Clique/toque sem arrasto | Alterna montado ↔ explodido | `Enter`/`Espaço` na figura, ou botão **Explodido** |
| Apontar para um estrato ou legenda | Isola o estrato | Foco na legenda; teclas `1`–`4` fixam, `Esc` libera |
| Clique na legenda | Fixa/libera o destaque | `Enter` na legenda (botão com `aria-pressed`) |
| — | Superfície ↔ malha | Botão **Malha** |
| — | Pausa/retoma a animação contínua | Botão **Movimento** |

No toque, `touch-action: pan-y` preserva a rolagem vertical da página.

**Política de execução.** O laço de `requestAnimationFrame` só roda com o hero na tela, a aba visível, movimento não pausado e sem `prefers-reduced-motion`. Fora disso o canvas só redesenha sob demanda (uma interação, um resize) e para quando as molas assentam. Delta de tempo real, limitado a 100 ms. Buffers de instância enviados uma única vez; nenhum objeto é alocado por quadro. Perda de contexto suspende o laço; a restauração recria os recursos.

**Regulador de resolução.** Duas janelas seguidas de 90 quadros abaixo de ~48 quadros/s iniciam um teste com 60% dos pixels. Se a cadência melhorar 15% ou mais, a GPU era o gargalo e a redução fica; se não melhorar, a taxa está limitada por outra coisa (monitor de 30 Hz, modo de economia) e a resolução original volta. Piso de 0,8 pixel de buffer por pixel CSS.

**Degradação.**

| Situação | O que aparece |
| --- | --- |
| Sem JavaScript | Imagem estática (`<noscript>`), legendas fixas, controles ocultos, todos os links ativos |
| Sem WebGL2, ou WebGL2 só por software | A mesma imagem estática, pedida assim que o script detecta a falta de contexto; o código 3D não é executado |
| `prefers-reduced-motion` | Quadro WebGL estático e interativo; sem laço contínuo, sem animações CSS; **Movimento** desligado, mas disponível |
| Contexto perdido | Laço suspenso; retomada automática na restauração |

O layout é idêntico com e sem script: as legendas nascem na mesma posição, calculada em CSS com os mesmos números que o script usa.

## 4. Capturas

| Pasta | Conteúdo |
| --- | --- |
| [`after/`](after/) | Homes PT/EN: 1920×1080, 1440×900 @1x e @2x, 2560×1440 @1,5x, 3840×2160 @1x e @2x, 768×1024 @2x, 390×844 @3x, 320×568 @2x; hero inteiro nos layouts estreitos |
| [`poses/`](poses/) | Explodido, montado, malha, malha montada, foco em cada estrato, órbitas, vista de cima; [folha de poses](poses/00-folha-de-poses.png) |
| [`motion/`](motion/) | Sequências em tempo real: [entrada](motion/01-entrada-1440.png), [ciclo de requisição](motion/02-ciclo-de-requisicao-1440.png), [montar](motion/03-montar-1440.png), [superfície → malha](motion/04-superficie-para-malha-1440.png), [entrada no mobile](motion/05-entrada-390.png) |
| [`compare/`](compare/) | Antes/depois em 1440×900 e 390×844; recortes de nitidez ampliados sem interpolação em 1× e 2× |
| [`fallback/`](fallback/) | Sem JavaScript, sem WebGL2, movimento reduzido |
| [`before/`](before/), [`explorations/`](explorations/) | Estado anterior e os três estudos |

As sequências são folhas de quadros capturados em tempo real numa única sessão, não um vídeo: os tempos impressos são os do relógio da captura.

## 5. Métricas reais

Nenhuma taxa é prometida: abaixo está só o que foi medido, e em que condições.

### 5.1 Quadros

Medido por [`tools/frames.mjs`](tools/frames.mjs): 12 s de animação contínua por configuração (um ciclo de requisição completo), com o hero na tela, depois da entrada — [dados](metrics/frames.json). O intervalo é o tempo entre callbacks de `requestAnimationFrame`; "script" é o tempo de JavaScript do quadro (atualização + envio dos comandos); "GPU" vem de `EXT_disjoint_timer_query_webgl2`; "thread principal" é a fração de tempo ocupada, lida pelo protocolo de depuração.

| Configuração | Buffer | Buffer por px CSS | Intervalo entre quadros P50 / P95 / P99 (ms) | Script por quadro P50 / P99 (ms) | GPU por quadro P50 / P99 (ms) | Thread principal | Quadros > 20 ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440×900 @1x | 769×826 (0,64 MP) | 1 | 8,3 / 8,4 / 8,5 | 0,0 / 0,2 | 0,26 / 3,89 | 3,2% | 0 |
| 1440×900 @2x (Retina) | 1538×1651 (2,54 MP) | 2 | 8,3 / 8,4 / 8,5 | 0,0 / 0,2 | 0,27 / 4,04 | 3,3% | 0 |
| 1920×1080 @1x | 816×1006 (0,82 MP) | 1 | 8,3 / 8,4 / 8,4 | 0,0 / 0,2 | 0,28 / 0,68 | 3,0% | 0 |
| 2560×1440 @1x | 816×1024 (0,84 MP) | 1 | 8,3 / 8,4 / 8,5 | 0,1 / 0,2 | 8,15 / 8,50 | 3,2% | 0 |
| 2560×1440 @1.5x | 1224×1328 (1,63 MP) | 1,50 | 8,3 / 8,4 / 8,4 | 0,0 / 0,2 | 0,27 / 2,84 | 3,1% | 0 |
| 3840×2160 @1x (4K) | 816×1024 (0,84 MP) | 1 | 8,3 / 8,4 / 8,5 | 0,1 / 0,2 | 0,27 / 0,71 | 3,1% | 0 |
| 3840×2160 @2x (4K HiDPI) | 1632×2011 (3,28 MP) | 2 | 8,3 / 8,4 / 8,4 | 0,0 / 0,2 | 0,28 / 2,60 | 3,1% | 0 |
| 768×1024 @2x | 734×1184 (0,87 MP) | 2 | 8,3 / 8,4 / 8,5 | 0,0 / 0,2 | 0,12 / 0,13 | 3,0% | 0 |
| 390×844 @3x | 626×1224 (0,77 MP) | 3,00 | 8,3 / 8,4 / 8,4 | 0,0 / 0,2 | 0,22 / 0,77 | 3,4% | 0 |
| 320×568 @2x | 344×736 (0,25 MP) | 2,00 | 8,3 / 8,4 / 8,4 | 0,0 / 0,2 | 0,20 / 0,91 | 3,1% | 0 |

- O buffer é nativo em todas as configurações, inclusive 4K com densidade 2× (3,28 MP, abaixo do orçamento de 3,6 MP). Nenhum quadro passou de 20 ms; o maior intervalo foi 8,6 ms. Sem erros de página. Maior variação do heap de JavaScript durante uma medição: 0,65 MB.
- A cadência de 8,3 ms é a da fonte de quadros do Chrome headless nesta máquina (120 Hz sintéticos), não a de um monitor. O dado útil é o custo: ≤ 0,2 ms de script no P99 e cerca de 3% da thread principal.
- A linha 2560×1440 @1x registrou 8,2 ms de GPU no P50 sem mudança na cadência nem no script, enquanto configurações com mais pixels mediram ≈ 0,27 ms. Parece um artefato da consulta de tempo naquela execução; o valor está mantido como foi medido.

Com a CPU desacelerada 6× pelo protocolo de depuração, para aproximar o custo de JavaScript num aparelho modesto (a GPU não é desacelerada) — [dados](metrics/frames-cpu6x.json):

| Configuração | Buffer | Buffer por px CSS | Intervalo entre quadros P50 / P95 / P99 (ms) | Script por quadro P50 / P99 (ms) | GPU por quadro P50 / P99 (ms) | Thread principal | Quadros > 20 ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440×900 @1x | 769×826 (0,64 MP) | 1 | 8,3 / 8,4 / 8,5 | 0,4 / 0,7 | 0,09 / 0,74 | 19,1% | 0 |
| 1440×900 @2x (Retina) | 1538×1651 (2,54 MP) | 2 | 8,3 / 8,4 / 8,5 | 0,4 / 0,9 | 0,16 / 0,47 | 21,0% | 0 |
| 390×844 @3x | 626×1224 (0,77 MP) | 3,00 | 8,3 / 8,4 / 8,5 | 0,3 / 0,7 | 0,10 / 0,40 | 20,7% | 0 |

O intervalo máximo nessas execuções foi 16,7 ms (um quadro perdido isolado) e a thread principal ficou em ≈ 20%.

### 5.2 Lighthouse

Método das etapas anteriores: servidor local com gzip e 100 ms de atraso por resposta, 3 execuções por perfil, mediana ([ferramenta](tools/lighthouse.mjs)). O hero recusa WebGL por software, então o Chrome com `--disable-gpu` — a configuração usada até aqui — mede a página com a **imagem estática**. Por isso há dois caminhos medidos; a base `cde0d54` usava Canvas 2D e não depende de GPU.

| Página · perfil | Antes (`cde0d54`) | Depois · WebGL2 | Depois · imagem estática |
| --- | --- | --- | --- |
| PT · mobile | P 100 · LCP 1500 ms · TBT 0 ms | P 97 · LCP 1125 ms · TBT 202 ms | P 96 · LCP 2776 ms · TBT 7 ms |
| PT · desktop | P 100 · LCP 547 ms · TBT 0 ms | P 100 · LCP 464 ms · TBT 54 ms | P 99 · LCP 903 ms · TBT 0 ms |
| EN · mobile | P 100 · LCP 1504 ms · TBT 10 ms | P 97 · LCP 1118 ms · TBT 190 ms | P 96 · LCP 2789 ms · TBT 0 ms |
| EN · desktop | P 100 · LCP 538 ms · TBT 0 ms | P 100 · LCP 456 ms · TBT 71 ms | P 99 · LCP 879 ms · TBT 0 ms |

- Acessibilidade, boas práticas e SEO: 100 nas 36 execuções. Zero avisos de execução. CLS máximo: 0,010 (antes), 0,017 (WebGL2), 0,009 (estática).
- Critérios das etapas anteriores (performance ≥ 95, CLS < 0,05): cumpridos em todas as execuções; a menor nota de performance foi 96.
- **Caminho WebGL2:** o LCP melhorou porque o maior elemento passou a ser o nome (texto) e nenhuma imagem é baixada para o hero; a página ficou 32 KB mais leve (311 → 279 KB no mobile). Em troca, o TBT simulado no mobile subiu de 0 para ≈ 200 ms: a construção da cena e a compilação dos shaders acontecem numa tarefa, com a CPU desacelerada 4× pelo Lighthouse.
- **Caminho da imagem estática — regressão conhecida:** o LCP simulado no mobile foi de 1,50 s para 2,78 s, acima do limite "bom" de 2,5 s. A imagem (90 KB) só é pedida depois que o script constata a falta de WebGL2 e disputa a banda simulada com as três fontes. Pré-carregá-la resolveria esse número, mas faria todo visitante com WebGL2 baixar uma imagem que não usa. Ficou registrado para a Etapa 13.
- Resumos e relatórios: [lighthouse-webgl](metrics/lighthouse-webgl/summary.json), [lighthouse-still](metrics/lighthouse-still/summary.json).

### 5.3 Transferência

Medida por [`tools/transfer.py`](tools/transfer.py) (gzip nível 6) — [dados](metrics/transfer.json).

| Recurso | Antes | Depois |
| --- | --- | --- |
| Scripts do hero (gzip) | 7.067 B | 25.435 B |
| CSS do hero (gzip) | dentro de `style.css` | 5.303 B em `hero/hero.css` |
| `style.css` (gzip) | 8.650 B | 7.910 B |
| `index.html` / `en/index.html` (gzip) | 9.421 / 9.004 B | 9.761 / 9.342 B |
| Imagem estática | 55.334 B, sempre baixada | 90.250 B (640w) ou 203.276 B (1100w), só no fallback |

## 6. Testes

| Suíte | Resultado | O que cobre |
| --- | --- | --- |
| [`tools/checks.mjs`](tools/checks.mjs) | 156/156 ([dados](metrics/checks.json)) | Composição nas duas homes em 8 viewports (sem overflow, sem texto sobre a escultura, legendas alinhadas aos estratos); política de execução (pausa fora da tela, aba oculta, botão Movimento); ponteiro; teclado e foco visível; perda e restauração de contexto; regulador com cadência limitada artificialmente; movimento reduzido; sem JavaScript; sem WebGL2 (`?hero=nogl` e Chrome real com `--disable-gpu`) |
| [`tools/unit.test.mjs`](tools/unit.test.mjs) | 11/11 | Matrizes, molas e invariantes da escultura (contagem de instâncias, limites dos estratos, eixos) |
| [`tools/preservation.mjs`](tools/preservation.mjs) | 81/84 dentro do critério ([dados](metrics/preservation.json)) | Tudo o que não é hero contra a base `cde0d54`, pixel a pixel: cabeçalho, seções e rodapé das homes em 5 viewports PT/EN; páginas inteiras do laboratório e dos cinco estudos em 2 viewports PT/EN |

Sobre a regressão pixel a pixel: 67 comparações idênticas e 14 com no máximo 0,001% dos pixels diferentes (ruído de rasterização). As 3 restantes são a seção de projetos das homes, com até 2,3% dos pixels diferindo em média 0,011 nível de 255 por canal — abaixo de um nível, invisível — e sem padrão entre idiomas ou viewports. Nenhuma diferença de layout, tamanho ou conteúdo fora do hero.

Validação dirigida ao que mudou; a auditoria geral continua na Etapa 13.

## 7. Publicação

Em 2026-12-08 o proprietário determinou o deploy imediato. A `main` avançou por fast-forward de `4bb0454` para `85af72f` (sem commit de merge, sem reescrita de histórico) e o GitHub Pages concluiu o build nesse commit. Conferido em produção logo depois:

- https://caayu.github.io/portfolio/ e `/en/` respondem 200 e servem o hero novo; em 1440×900 e em 390×844 (emulado) o núcleo roda em WebGL2 com buffer nativo e sem recursos com falha.
- Laboratório, cinco estudos (PT e amostra EN), `sitemap.xml`, as duas imagens estáticas e os PDFs de currículo respondem 200.

A publicação levou ao ar todo o conteúdo das etapas 01–11.1 que estava na branch, inclusive os quatro currículos e as traduções cuja aprovação editorial o proprietário ainda não havia registrado. As capturas de evidência, as medições de quadros e esta documentação foram concluídas depois do deploy, a pedido.

## 8. Reprodução

A partir de `caayu-portifolio/`, com Playwright e Lighthouse em `.audit-tools/` e um servidor estático na raiz do repositório (porta 4311):

```
node github-pages/docs/evidence/hero-reimagined/tools/checks.mjs
node github-pages/docs/evidence/hero-reimagined/tools/frames.mjs
THROTTLE=6 node github-pages/docs/evidence/hero-reimagined/tools/frames.mjs github-pages/docs/evidence/hero-reimagined/metrics/frames-cpu6x.json
node github-pages/docs/evidence/hero-reimagined/tools/capture.mjs
node github-pages/docs/evidence/hero-reimagined/tools/lighthouse.mjs <exportação de cde0d54> still
node github-pages/docs/evidence/hero-reimagined/tools/lighthouse.mjs <exportação de cde0d54> gpu
node github-pages/docs/evidence/hero-reimagined/tools/preservation.mjs <url da base> <url atual>
```

A partir de `github-pages/`: `node --test docs/evidence/hero-reimagined/tools/unit.test.mjs` e `python docs/evidence/hero-reimagined/tools/transfer.py`. As imagens estáticas saem de [`tools/still.mjs`](tools/still.mjs). Parâmetros de depuração da home: `?hero=stats` (expõe medições), `?hero=nogl` (força a imagem estática), `?hero=still` (pula a entrada).

## Limitações

- **Uma única máquina, e rápida.** Todas as medições de quadros vêm de uma GPU de desktop (Radeon RX 7700 XT). Não há medição em GPU integrada, notebook modesto ou celular físico; o comportamento nesses aparelhos não foi observado. A execução com CPU desacelerada aproxima só o custo de JavaScript, não o da GPU.
- **Fonte de quadros sintética.** O Chrome headless não tem monitor: a cadência de 8,3 ms é a do relógio interno dele, não um vsync real. Os números valem como custo por quadro, não como taxa de exibição num monitor.
- **Regulador de resolução** validado com atrasos artificiais, não com uma GPU realmente lenta.
- **Motores e tecnologia assistiva.** Só Chrome/Windows, com mobile emulado. Firefox, Safari, leitores de tela e toque real não foram avaliados.
- **Lighthouse do fallback** com LCP mobile simulado de 2,78 s (seção 5.2).
- **Tempo de GPU** vem de `EXT_disjoint_timer_query_webgl2`, que mede os comandos do quadro, não a composição da página.
- **Estudos de composição** (`explorations/mock.html`) só rodam no commit `4e25eba`; as ferramentas do hero anterior, em `cde0d54`.
- **Aprovação artística** e polimento permanecem em aberto, com o proprietário.
