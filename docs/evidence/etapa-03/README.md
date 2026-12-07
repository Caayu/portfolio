# Evidências — Etapa 03 (apresentação dos projetos)

O "antes" visual da página inteira é a pasta [`../etapa-02/screens`](../etapa-02/screens); aqui ficam os recortes da seção antiga e o estado novo.

| Arquivo | Conteúdo |
| --- | --- |
| `screens/antes-*-projetos.png` | Antes: seção de projetos em carrossel (commit `0323c85`) nos cinco tamanhos. |
| `screens/{tamanho}.png` | Depois: primeira dobra em 1920×1080, 1440×900, 768×1024, 390×844 e 320×568 (DPR 1, após fontes). |
| `screens/{tamanho}-full.jpg` | Depois: página completa, com as imagens lazy já carregadas. |
| `screens/{1440x900,390x844}-sem-js.jpg` | Depois: página completa com JavaScript desativado. |
| `lighthouse-compare.json` | Antes/depois, 3 execuções por perfil, medianas e deslocamentos por nó. |
| `lighthouse-depois-{mobile,desktop}.json` | Relatório completo da execução mediana. |
| `browser-checks.json` | Estrutura, teclado, âncoras, alvos de toque, reduced motion, sem JS, links, funções preservadas e comparação de pixels do hero. |
| `refino-vendaguard/` | Refinamento pós-revisão: prancha 05 antes (marca) e depois (captura real da galeria) e Lighthouse de 3 execuções do estado final. As capturas `screens/*`, `browser-checks.json` e `lighthouse-depois-*.json` já refletem o estado final. |
| `tools/` | Scripts usados. `mkimg.mjs` gerou o recorte WebP; `shot-el.mjs` captura um elemento. |

## Método

- Mesmo método da Etapa 02: servidor estático local (`tools/serve2.mjs`) com gzip e 100 ms de latência por resposta; Lighthouse 13.7.0, Chrome headless, mobile padrão com throttling simulado e `desktop-config`; Chrome novo por execução; mediana de 3.
- Antes = `git archive 0323c85`; depois = árvore da Etapa 03. Os dois medidos na mesma sessão e na mesma máquina.
- O "antes" reproduziu a baseline registrada na Etapa 02 (CLS 0,018043 mobile; LCP 973 ms), o que valida a comparação.
- Capturas e verificações com Playwright 1.65.2 e Chrome instalado, servidor sem latência.

## Reprodução

A partir de `caayu-portifolio`, com `.audit-tools` instalado (ver `../tools/README.md`), copiar `tools/*.mjs` para `.audit-tools/` e:

```powershell
git -C github-pages archive 0323c85 -o before.tar   # extrair em <pasta-antes>
node .audit-tools/serve2.mjs <pasta-antes> 5111 100
node .audit-tools/serve2.mjs github-pages 5114 100
node .audit-tools/serve2.mjs github-pages 5112 0
node .audit-tools/lh-compare-sim.mjs <saida> antes=http://localhost:5111/ depois=http://localhost:5114/
node .audit-tools/shots3.mjs http://localhost:5112/ <saida>
node .audit-tools/checks3.mjs http://localhost:5112/ http://localhost:5111/ <saida>
```

`shots3.mjs` aceita `SIZES=1280x800,1010x768` para larguras extras e `CROP=1` para recortar só a seção; `crop.mjs` fatia uma captura longa para inspeção em escala real.
