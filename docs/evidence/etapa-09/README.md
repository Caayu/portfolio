# Etapa 09 — visualizador procedural

Base aprovada: 072e95c8d0ce6692caaccac0961354d51a3c36fd. Branch feat/portfolio-v2. Entrega restrita à Etapa 09, sem merge/publicação ou Etapa 10.

- [Página técnica](../../../lab/toroidal-knot/index.html): seis capítulos, equações reais e três diagramas responsivos, disponíveis sem JavaScript. Cinco modos (Curva, Seções, Malha, Superfície iluminada e Retícula), normais selecionadas, tesselação, rotação e reset acessíveis. Link discreto no hero.
- [Matemática](MATHEMATICS.md): curva 2:3, referencial auxiliar, winding, topologia modular, rotações e ortográfica, normal e luz artística de dois lados, processamento por pixel. [Arquitetura](RENDERER_ARCHITECTURE.md): núcleo compartilhado, três canvases, alocações, composição e limites.
- [Performance](PERFORMANCE.md): baseline real, P50/P95/P99, instrumentação separada e dados brutos. Candidato de cache não incorporado; interferência de diagnósticos e variação dos blocos explicitadas, sem FPS inventados.
- [Testes matemáticos](math-tests.txt): 9/9 PASS, cinco tesselações. Contagens, índices, fechamento, finitude, normais, normalização, periodicidade, raio, rotações e determinismo, com tolerâncias documentadas.
- [Navegador](browser-checks.json): 10 casos com JS e 10 sem JS nos cinco viewports; sem overflow, console/recursos com falha em funcionamento normal. Teclado, mouse, toque emulado, rolagem, pointercancel/lostpointercapture, reset, reduced motion, fallback por módulo/contexto e 13 links internos 200. [Interação adicional](interaction-checks.json): Tab/foco/ativação, nenhum RAF em repouso e oito entradas agrupadas em um RAF.
- Preservação: 40 igualdades de pixels do canvas (dois modos × quatro poses × cinco viewports), caixas do hero/canvas iguais à base. 54 arquivos existentes dos estudos, ativos, CSS compartilhado e app preservados por [comparação de conteúdo](source-preservation.json). Hero recebe somente link e reset sob a legenda.
- [Lighthouse](lighthouse-compare.json): 12 execuções, Performance 99–100, demais categorias 100, CLS máximo 0,019915. Metas cumpridas em laboratório. Sem repetição dos cinco estudos.
- 56 screenshots em [screens](screens/), incluindo hero antes/depois nos cinco tamanhos, cinco modos, DPR 1/2/3 e diagramas com/sem JS. Capturas estáticas atualizadas após ajustar os quatro vértices da face no diagrama tubular e usar crispEdges nos pixels dos diagramas, evitando frestas de antialiasing. Esse ajuste final dos SVGs não altera layout, código do visualizador ou medições; Lighthouse foi coletado antes dele.

## Capturas para revisão

[Hero antes 1920](screens/hero-before-1920.png) · [depois 1920](screens/hero-after-1920.png) · [antes 320](screens/hero-before-320.png) · [depois 320](screens/hero-after-320.png). [Laboratório 1440](screens/lab-full-1440.jpg) · [laboratório 320](screens/lab-full-320.jpg) · [sem JS 320](screens/lab-nojs-320.jpg) · [diagrama tubular 390](screens/lab-superficie-390.jpg) · [retícula 390](screens/lab-reticula-390.jpg).

## Limites e continuidade

Chrome/Windows headless; toque, mobile e DPR emulados. Sem aparelho físico, outros motores, leitor de tela ou latência de apresentação medida. Microensaios exploratórios com interferência observada; não certificam ganho causal ou desempenho em hardware móvel. A resolução fixa preserva o padrão, com nitidez limitada em telas densas. Painter e luz continuam aproximações da base.

STATUS, ROADMAP, CONTENT_PENDING e DESIGN_DIRECTION atualizados. Para a Etapa 13: LCP mobile histórico de Cerne 1.881 ms, Material Studio 2.156 ms e VendaGuard 1.857 ms; nenhuma dessas páginas modificada. Pendências profissionais preservadas. Commits incrementais: cd280e4 (núcleo/interação), 84023a2 (laboratório) e commit(s) de evidências posteriores consultáveis em git log. Push somente para origin/feat/portfolio-v2.
