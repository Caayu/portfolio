# Evidências — Etapa 02 (hero e posicionamento)

Separadas da baseline da Etapa 01 (`docs/evidence/*`), que permanece intacta e serve como "antes" visual.

| Arquivo | Conteúdo |
| --- | --- |
| `screens/*.png` | Depois: viewport e página completa em 1920×1080, 1440×900, 768×1024, 390×844, 320×568 (DPR 1, após fontes). `390x844-sem-js.png`: fallback sem JavaScript. |
| `lighthouse-compare.json` | Antes/depois, 3 execuções por perfil, medianas, deslocamentos por nó; variante com preload descartada; cenário devtools secundário. |
| `lighthouse-{antes,depois}-{mobile,desktop}.json` | Relatório completo da execução mediana. |
| `browser-checks.json` | Foco por teclado, modos Retícula/Malha, setas no canvas, CTAs, overflow, reduced motion e sem JS. |
| `fallback-geometry{,-antes}.txt` | Diferença de geometria com fontes web bloqueadas versus carregadas, por viewport. |
| `tools/` | Scripts usados (servidor, Lighthouse, screenshots, verificações, diagnóstico). |

## Método

- Servidor estático local (`tools/serve2.mjs`): gzip e latência uniforme de 100 ms por resposta, sem regra por tipo de arquivo. Antes = `git archive e58bb74`; depois = árvore da Etapa 02. Mesmo servidor, máquina e versões para ambos.
- Lighthouse 13.7.0, Chrome headless 158 `--disable-gpu`, mesma configuração da baseline (mobile padrão com throttling simulado; `desktop-config`). Chrome novo por execução.
- Validação do cenário: o "antes" local reproduz o CLS mobile publicado (0,148626 local × 0,148583 em produção; 328 KB transferidos nos dois). Desktop local antes = 0,106 (produção 0,139): mesma causa, intensidade menor.
- Cenário secundário com throttling devtools real: o "antes" mobile não reproduz o problema (fontes chegam antes do primeiro paint); registrado apenas como sensibilidade.

## Reprodução

A partir de `caayu-portifolio`, com `.audit-tools` instalado (ver `../tools/README.md`), copiar `tools/*.mjs` para `.audit-tools/` e:

```powershell
git -C github-pages archive e58bb74 -o before.tar
node .audit-tools/serve2.mjs <pasta-antes> 5111 100
node .audit-tools/serve2.mjs github-pages 5112 100
node .audit-tools/lh-compare-sim.mjs <saida> before=http://localhost:5111/ after=http://localhost:5112/
node .audit-tools/shots.mjs http://localhost:5112/ <saida> full
node .audit-tools/checks.mjs http://localhost:5112/ <saida>/sem-js.png
```

`browser-checks.json` registra avisos `willReadFrequently`: vêm do `getImageData` do próprio teste ao comparar pixels do canvas, não do site.
