# Fontes — Vale Verde / Etapa 06

Consulta: 2026-12-07 (America/Sao_Paulo). Portfólio: `feat/portfolio-v2`, base aprovada `f0cbf88fbaf14efa93aa1cc3c089213f6d22808b`. Escopo: publicação técnica estática; nenhum arquivo, branch ou publicação de Caayu/fazendinha foi alterado.

## Referências confirmadas

| Estado | Referência confirmada |
| --- | --- |
| main e binário 2D publicado | `1e7dbc9c4a246de2383ad3fdaab367177b27e4b0` |
| feat/cozy-hd2d-full-world | `84a439e7ace1eab7c3368efdc29f5708ad5070f2` |
| experiment/cozy-hd2d | `619b008c6fbbcc0c77e2c0e51561d6e083a2ce38` |

As três branches foram lidas pelo conector GitHub, endpoint branches. [branches.json](branches.json). As duas primeiras continuam nos SHAs fornecidos no briefing. O experimento é referência de origem, não uma quarta edição publicada.

O workflow [pages.yml](https://github.com/Caayu/fazendinha/blob/1e7dbc9c4a246de2383ad3fdaab367177b27e4b0/.github/workflows/pages.yml) envia `web/` sem recompilar. O [run 47344915498](https://github.com/Caayu/fazendinha/actions/runs/47344915498), main 1e7dbc9, terminou com sucesso. O run posterior 47418404752 falhou: não se presumiu que seu código substituiu a versão pública. Além do workflow, baixamos o WASM realmente servido e calculamos SHA-256 e o hash Git blob: **434.738 B**, SHA-256 `d9beb3fe168ee56b18cae4bcbca9c482f8b23e7eda27ffc0b12366b4986942ed`, Git blob `0c8c6f6e69550afa17a976c96c297013b0087bd2`, igual à árvore da main. [game/publication.json](game/publication.json). Isso confirma o binário, não presume igualdade de todos os assets da origem pública.

## Matriz de afirmações e fontes

Todos os caminhos abaixo são relativos a [Caayu/fazendinha](https://github.com/Caayu/fazendinha). main = 1e7dbc9c4a246de2383ad3fdaab367177b27e4b0; HD = 84a439e7ace1eab7c3368efdc29f5708ad5070f2. Links na página fixam cada caminho pelo SHA. [SOURCE_EXCERPTS.md](SOURCE_EXCERPTS.md) guarda recortes dirigidos com linhas; não é um espelho do repositório.

| Conteúdo | Ref / arquivos inspecionados | Conclusão e limite |
| --- | --- | --- |
| Plataforma e build | main: Cargo.toml, package.json, .github/workflows/pages.yml | Crate cdylib sem dependências; alvo wasm32, otimização s, LTO, panic abort; Pages envia web. Nenhum Bevy ou app desktop comprovado na main. |
| Host e ABI | main: src/lib.rs, web/app.js | Exports extern C; WasmCell/UnsafeCell com Game global; input por máscara/chamadas; memória linear para RGBA, JSON e texto de save. Single-thread pressuposto pela implementação. |
| Estado e loop | main: src/world.rs, src/types.rs | Game possui calendário, grids, 24 slots, animais, NPCs, buffers. tick limita dt a 0,05; RAF no JS, HUD a ≥0,12 s; pausa do menu retorna antes de tick/render. Não há ECS, worker nem taxa de FPS garantida. |
| Módulos | main: src/lib.rs | world, types, render, npcs, mine, progression, cooking. A reorganização world/* e wasm_api pertence à branch HD. |
| Interação sistêmica | main: src/cooking.rs, src/world.rs, src/progression.rs, src/npcs.rs, src/types.rs; src/mine.rs dirigido | Ann ensina omelete sem requisito de corações; 2 ovos + 1 leite na casa, +20 XP Culinária, Vigor 180 minutos do jogo, encerra ao dormir. Cultivo diário, produção animal, amizade, pesca, mina, habilidades e decoração compartilham estado/inventário. |
| Calendário | main: world::advance_day | Estações de 14 dias, crescimento condicionado à rega, sem bloqueio por estação. Economia de remessa liquidada de manhã. Não anunciar culturas que murcham no inverno. |
| Arte pública | main: src/render.rs, world::render | Pixel art procedural, ferramentas por progresso/direção, animais, humanoides, árvores sazonais, partículas, tint e add_light em CPU. Sem arquivos externos de sprites na árvore consultada. |
| HD-2D implementado | HD: crates/cozy_hd2d/Cargo.toml, src/main.rs, src/sim.rs dirigido; docs/hd2d-full-world/ARCHITECTURE.md | Bevy 0.20 declarado; cfg nativo e wasm/WebGPU; dependência path do núcleo; Game como resource, cadeia Update. Não implica publicação ou suporte certificado a todo desktop/celular. |
| Arte e animação HD | HD: pixelart/mod.rs, animator.rs; ART_DIRECTION.md | Camadas e poses rasterizadas, clipes e portão de impacto, cenário procedural/shaders. Direção de arte também contém prescrições. Capturas antigas não comprovam todo upgrade posterior. |
| Persistência pública | main: lib.rs export_save/import_save_buf; web/save-store.js; app.js | Texto FAZ1, índice JSON; três slots novos; legado copiado ao primeiro perfil, antigos extras mantidos. Auto a cada 20 s, manhã, pagehide/visibilitychange e ações. Não há UI de import/export de arquivos. |
| Persistência HD | HD: src/save.rs, crates/cozy_hd2d/src/persistence.rs; ADR 0006 | Leitura por seção/validação de domínio, instância temporária antes de trocar Game, backup e preservação de corrompido, arquivos nativos, importação 2D/.faz e exportação. Não atribuir robustez nova à main. |
| Decisões verificáveis | HD: ADRs 0001, 0002, 0006, 0008, cruzadas com Cargo/main/persistence/pixelart | Núcleo único, FAZ1 e arte procedural. Alternativas e trade-offs são documentados nessas ADRs; não são inferências de intenção do autor. |
| Performance 2D | main: árvore web/fazendinha.wasm, app.js, Game/render | Artefato 434.738 B = 424,55 KiB; buffer 518.400 B por aritmética. Não se mediram carregamento, frame time, GC ou memória total. Iteração de entidades e objetos temporários descritos como código, não benchmark. |
| Performance HD | HD: PERFORMANCE.md; evidence/web/web_bench_warmup_ab_chrome.json | Registro histórico transcrito: warmup 7,81 s / 42 pipelines; janela farm_day_walk 42,3 ms com, 2213,9 ms sem. Também há 16 quadros >50 ms após warmup (pior 1008,5 ms). Não remover outliers nem anunciar FPS atual. Uma execução de cada variante, máquina potente, causa das travadas não confirmada. |
| Input | main: app.js keyboard/mouse; HD: sim.rs dirigido e arquitetura | main sem locomoção touch completa comprovada; HD possui touch no gameplay/UI, teste físico ainda pendente. |
| Testes | main: package.json, tests/smoke.mjs, tests/save-store.mjs; Rust cooking/progression/world | Suítes existentes inspecionadas, não executadas nesta sessão. |
| Histórico e CI | HD: STATUS.md, TEST_REPORT.md, NEXT_TASKS.md; API actions run/jobs 47659213337 | STATUS relata 57/51 testes Rust + 7 suítes JS. CI do SHA atual falhou em Clippy do núcleo; unidade foi skipped, docs e formato HD passaram. A página não declara CI verde. |
| Limitações e planos | HD: STATUS, NEXT_TASKS, BUG_REGISTRY dirigido | Bugs de inventário/save com correções só na branch, regras e aprovação visual pendentes, memória Vulkan e travadas web, GPU modesta sem ensaio. Living Agriculture/Production Chains/Living Economy são planejados. |

## Imagens e autoria

- **farm.png e house.png**, 480×270 PNG: pixels reais extraídos do canvas público nesta sessão. Perfil Chrome temporário, novo slot “Caderno Vale Verde”; andar à esquerda e para cima entra pela porta. Nenhuma alteração de save, teleporte, imagem gerada ou modificação do jogo. Interior confirmado no HUD e após Continuar numa recarga. PNG original pequeno conserva os pixels, sem conversão com perdas. A capa usa 960×540 (2×) nos viewports largos, 480×270 quando cabe; telas estreitas usam escala fracionada por necessidade, com nearest-neighbor/pixelated.
- **hd2d-morning.webp**: original `docs/hd2d-full-world/evidence/desktop/02_farm_morning_hud.jpg` em HD; 1600×900 → 1280×720, WebP q0,86, sem crop. Captura histórica arquivada, anterior a upgrades posteriores; não foi executada aqui.
- **hd2d-winter.webp**: original `docs/hd2d-full-world/evidence/desktop/10_farm_winter.jpg` em HD; mesmo tratamento. Neve e culturas verdes não são prova de regra sazonal.
- URLs, hashes dos originais, dimensões e tamanho em [game/publication.json](game/publication.json). O conector GitHub não baixa binários; os dois originais foram obtidos por HTTPS raw no SHA fixado. Imagens renderizadas foram abertas para inspeção.
- Arte/som procedurais pertencem ao código do projeto. Desenvolvimento independente de Caio Henrique (Caayu), assistido por IA, sem atribuição inventada de trabalho manual ou decisões exclusivamente humanas.
- A direção de arte lista Fira Sans Mozilla/Carrois sob SIL OFL 1.1, com arquivo de licença em `crates/cozy_hd2d/assets/fonts/FiraSans-License.txt`. Os demais assets são rotulados “licença do projeto”, mas **não há LICENSE na árvore consultada**. Não foi inferida licença aberta ou autorização irrestrita de redistribuição. Uso das capturas neste estudo é solicitado pelo proprietário; nenhum asset é relicenciado.
- Vídeos existem na branch, mas não foram baixados nem incorporados. A página não carrega WASM/iframe/vídeo.

## Sessão e limites

Inspeção do repositório exclusivamente em leitura via conector GitHub; cópias de consulta ficam fora do repositório do portfólio, em .audit-tools/fazendinha-readonly. A Fazendinha não recebeu commits, builds, publicação ou alteração de arquivos. Nenhuma suíte Rust/JS do jogo foi reexecutada. A demo foi exercitada por um smoke curto em Chrome isolado (criação, movimento, porta, gravação de saída, recarga e continuidade), não uma certificação de todos os sistemas.

Os testes novos são do portfólio. [README.md](README.md) reúne metodologia, screenshots, Lighthouse e limitações. Números Lighthouse não dizem nada sobre o desempenho do jogo. Não há campo/produção, Safari/Firefox, leitor de tela, aparelho touch físico, GPU integrada ou soak do jogo nesta entrega.
