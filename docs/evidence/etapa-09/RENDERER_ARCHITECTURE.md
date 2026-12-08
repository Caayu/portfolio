# Arquitetura do renderizador — Etapa 09

Base aprovada 072e95c, branch feat/portfolio-v2. Canvas 2D e JavaScript próprios; sem biblioteca 3D, modelo importado, WebGL ou WebGPU.

## Responsabilidades e ciclo de vida

`malha-core.js` exporta curva, produto vetorial, normalização, criação da malha, projeção, factory do renderizador e ligação de entradas. A extração conserva a ordem aritmética da geometria e desenho. `malha.js` inicializa apenas o hero e seus controles. `lab/toroidal-knot/lab.js` importa o mesmo núcleo, acrescentando linhas da curva, doze seções e normais selecionadas por callbacks exclusivos do laboratório. A home não importa o laboratório, suas explicações ou diagramas. `case-study.css` é reutilizado intacto; CSS local em lab.css.

1. Construir a malha uma vez (96×18 na home); validar limites inteiros da tesselação no núcleo.
2. Criar canvases intermediários 620×430: frame e model. Modelo pede contexto com `willReadFrequently:true`, como na base; isso é uma dica ao navegador, não garantia de backend.
3. Pintar frame fixo uma vez.
4. Desenho sob demanda: transformar pontos; criar registros de face e ordenar; calcular normal/intensidade; construir paths e preencher/contornar; no modo Retícula, ler/processar/gravar a região.
5. Compor frame+model no canvas visível; copiar faixas de impressão.
6. Um booleano agrupa entradas no próximo requestAnimationFrame. Nenhum loop contínuo. Reset só orienta; tesselação só muda na bancada e reconstrói a malha.

## Custo e alocações

Geometria inicial O(NM). Cada desenho O(V+F log F+A), além do custo do backend de rasterização e composição dependente de área/overdraw. A=129.600 apenas na Retícula. V=F=1.728 na home. Camada fixa, malha de objeto e canvases persistem.

Temporários por desenho: um array externo de V pontos e V arrays de três coordenadas; array e F objetos `{face,z}` para sort; array de quatro pontos por face, arrays das duas arestas/produto/normal, cores RGB e arrays de composição; ImageData de 518.400 bytes na Retícula, criado por leitura do navegador. Estimativa de contagens por inspeção, não perfil de heap medido. Retenção/liberação/GC são do motor. Typed arrays e buffers persistentes exigiriam alterações no acesso e sort; não foram adotados sem ensaio causal favorável.

Geometria e cálculos JavaScript executam na CPU; implementação Canvas pode empregar aceleração/filas internas do navegador. Tempos de chamadas não certificam execução exclusivamente CPU nem tempo completo do backend.

## Interação e acessibilidade

Canvas focável com nome e instruções, setas (0,16 rad) e Home, mouse e Pointer Events (0,012 rad/pixel CSS), botão explícito Restaurar posição. Rádio e ranges nativos na bancada; contagens e descrição do estágio em regiões live. Sem gestos obrigatórios: teclado cobre as mesmas rotações. `touch-action:pan-y` mantém rolagem vertical mobile; arrasto horizontal gira. `pointerup`, `pointercancel` e `lostpointercapture` descartam drag pelo pointerId, impedindo movimento preso após interrupção.

Controles só aparecem após desenho bem-sucedido. Falta de JS, importação bloqueada ou contexto indisponível preserva a imagem original. Textos, equações, índice e diagramas SVG estáticos permanecem disponíveis. Normais amarelas são vetores selecionados na convenção da iluminação, sem teste de oclusão; checkbox habilitado apenas em Malha/Superfície. Não contam como novo modo de renderização.

## Nitidez

Resolução intrínseca deliberadamente constante em DPR1/2/3: não expandir o processamento de pixels por DPR² nem alterar células de cinco pixels. Em CSS menor que o tamanho nativo há redução fracionária; em telas densas não há detalhe geométrico adicional. O padrão permanece idêntico no bitmap, com suavização de exibição dependente do navegador. A home preserva composição, escala, paleta e orientação inicial. Diagramas têm versões verticais com labels legíveis no mobile.

## Limites da validação

Chrome/Windows headless, cinco viewports, toque emulado e DPR1/2/3. Não equivale a dispositivos físicos, Safari/Firefox, leitor de tela ou latência de apresentação. Evidências web e Lighthouse ficam no README/PERFORMANCE. Nenhum arquivo dos cinco estudos ou case-study.css foi alterado; não foram repetidas suas auditorias. Sem merge/publicação, internacionalização ou Etapa10.
