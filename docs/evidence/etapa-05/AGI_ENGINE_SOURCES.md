# AGI Engine — fontes do estudo de caso / Etapa 05

Consulta: 2026-12-07 (America/Sao_Paulo). Investigação exclusivamente por GET e leitura de arquivos públicos; nenhum checkout da engine foi editado, nenhum teste/build/benchmark nativo foi executado. Escopo de implementação: portfólio, branch `feat/portfolio-v2`, base `409ac2c6ebdfc664cfaf2675e3d24a1d3197479e`.

## Identificação da versão

- Repositório: [Caayu/agi-engine](https://github.com/Caayu/agi-engine), default `main` confirmado por metadata.
- Snapshot editorial: [`76d22e13d03dd62ab25d2718c19fbb1722028253`](https://github.com/Caayu/agi-engine/commit/76d22e13d03dd62ab25d2718c19fbb1722028253). O commit registra integração linear de R1, R2 e D; não aprova gameplay.
- [CMakeLists.txt](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/CMakeLists.txt): `project VERSION 0.6.6`, padrão C++20. A entrega mais recente documentada é v0.6.7D; não renomeamos isso como release 0.6.7D oficial.
- [README](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/README.md) continua declarando v0.2.1 e Playground v0.5. Sua descrição do profiler por atômicos independentes e lista de 21 benchmarks não representa toda a implementação atual. Não foi usada como única autoridade.
- [Handoff v0.6.7D](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/docs/handoffs/v0.6.7D.md): CMake permanece 0.6.6; testes documentados, playtest humano pendente. Notas históricas de “sem push” não foram tomadas como estado remoto atual.
- `GET /releases` retornou `[]`; `/git/refs/tags` retornou 404 (namespace ausente). A tentativa de `/tags` não é suportada pelo conector. Não se apresenta a entrega como uma release etiquetada.

## Branches e commits

[branches.json](branches.json) registra as 15 branches e SHAs consultados. [recent-commits.json](recent-commits.json) contém os 12 commits recentes da main, incluindo implementação da esquiva, câmera, testes e integração.

Todas as afirmações de funcionalidade atual se apoiam em arquivos do snapshot `76d22e1`. Branches `codex/agi-motion-m0`, `feat/agi-motion-m6`, `feat/agi-motion-m7`, `claude/agi-motion-rigged-import-*`, backups e trabalhos de startup/performance não foram agregados à main por inferência. Duas branches `claude/agi-motion-*` apontam ao mesmo SHA da main: seus nomes não comprovam presença de animação esquelética. PERF-01 é apresentado como relatório histórico da v0.6.4, mesmo que o código do coletor tenha sido integrado depois.

## Matriz de afirmações

Prefixo dos links de código: `https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/`. [SOURCE_EXCERPTS.md](SOURCE_EXCERPTS.md) preserva trechos selecionados com linhas originais. Os ADRs abaixo foram lidos integralmente; arquivos longos foram consultados com buscas e intervalos dirigidos.

| Capítulo / afirmação | Arquivos e evidência no snapshot |
| --- | --- |
| Plataforma, versão, build estático e módulos reais | `CMakeLists.txt`; `engine/CMakeLists.txt:30` (lista de `.cpp`, STATIC, d3d12/dxgi/Win32/XInput); `engine/src/core/Application.cpp:85–125` (input, eventos, update/render e profilers). |
| Handles geracionais e armazenamento denso | `docs/adr/0003-generational-slot-storage.md` (layout, contratos, swap-and-pop, gerações); `engine/src/scene/Scene.cpp`. Não há diagrama de plugins ou processos independentes. |
| Direct3D 12, uma fila DIRECT, listas e heaps | `engine/src/renderer/GraphicsDevice.cpp:275–410`; `D3D12Internal.hpp` (dois slots, arenas, lista separada de upload). Não alegar fila de cópia assíncrona. |
| Ciclo do quadro e fences | `GraphicsDevice.cpp:523–616`: espera pela fence do slot, coleta, reset, PRESENT→RT, gravação, RT→PRESENT, resolve, Close, Execute, Present, Signal. |
| Preparação, culling e passes | `Renderer.cpp:440–460,509–631`: frusta câmera/luz; um upload por objeto; shadow antes de forward; descritores de albedo e mapa. UI é componente separado (`UiRenderer.cpp`); `sandbox/src/village/VillageApp.cpp:1071–1080` chama renderScene, UI e endFrame nessa ordem. |
| Estados da shadow map | `ShadowMap.cpp:94–126`: PIXEL_SHADER_RESOURCE→DEPTH_WRITE→PIXEL_SHADER_RESOURCE. D32 para depth e resolução padrão 2048. |
| Iluminação e cor | `BuiltinShaders.hpp:113–236`: gamma aproximada 2,2, PCF 3×3, luz direcional/pontual, ambiente, fog, curva ACES. Não alegar renderer PBR, DXR ou cascatas implementadas. |
| Upload e lifetime | `D3D12Internal.hpp:113–396` (arena multipágina, alinhamento, preservação de páginas em crescimento); `:722–790` (descarte por fence); `docs/GPU_LIFETIME.md` (falhas, gerações, quarentena e gates). |
| Broadphase | `PhysicsWorld.hpp:25–42,594` e `PhysicsWorld.cpp`: Auto com limiar 256; duas árvores; `docs/adr/0007-dynamic-aabb-tree-broadphase.md` (alternativas, SAH, caixas expandidas, memória e reconstrução). |
| SAT e clipping | `Narrowphase.cpp:365–640`: 3 faces A + 3 faces B + 9 pares de arestas; clipping Sutherland–Hodgman; `:48–82` scratch limitado. |
| Solver e atrito | `PhysicsWorld.cpp:522–551,1699–1825`: warm start, impulsos normal/tangencial e cone de atrito; correção de posição separada em stepFixed. Configuração padrão 120 Hz em PhysicsWorld.hpp. |
| Character controller | `CharacterController.cpp:319–371`: broadphase overlapAabb + SpatialQuery::castCapsule, contato existente tratado por direção. Rotinas slideGround/slideAir, degraus e dodge; não atribuir comportamento atual apenas ao documento antigo v0.5. |
| Decisão de constantes / matrizes | `docs/adr/0005-direct-trs-and-per-frame-object-constants.md`, `Renderer.cpp:509–631`: cálculo direto, referência genérica de teste, um upload para dois passes, scratch por frame e variante inline descartada. |
| Publicação coerente / trade-offs | `docs/adr/0002-profiler-publication.md`; `core/Profiler.cpp:19–38,95–168`: três bancos, epochs, release/acquire, limites e perdas. Não repetir o estado obsoleto do README v0.2.1. |
| GPU profiler / memória | `D3D12Internal.hpp:885–997`, `GraphicsDevice.cpp` (query heap TIMESTAMP, READBACK, frequência); `core/MemoryStats.cpp`; `GPU_LIFETIME.md`: coleta de perfis concluídos, fila limitada e overflow. Não dizer que todo o quadro é livre de waits. |
| Estado, autoria e limitações | `docs/V0_6_7D_DODGE_AND_CAMERA.md`; `docs/handoffs/v0.6.7D.md`; `docs/GRAVITY_LATERAL_STATUS.md`; histórico com coautoria de IA. Responsável deve fazer playtest; gravidade lateral reprovada/congelada. Não atribuir decisão exclusivamente humana. |

## Métricas históricas publicadas

### Ensaio A — broadphase v0.4.0

- Código medido: [`d61094cc8ee153d1c8a655074de21f26323659f3`](https://github.com/Caayu/agi-engine/commit/d61094cc8ee153d1c8a655074de21f26323659f3); [workloads naquele commit](https://github.com/Caayu/agi-engine/blob/d61094cc8ee153d1c8a655074de21f26323659f3/benchmarks/src/main.cpp).
- Fonte dos números: `benchmarks/baselines/v0.4.0/ryzen5800x-rx7700xt/reference.csv` no snapshot principal. Cópia em [broadphase-v040-reference.csv](broadphase-v040-reference.csv). Protocolo: README do mesmo diretório. Selecionamos a comparação com referência **no mesmo binário**, não misturamos com `comparison.csv` antes/depois.
- 2.048 / 8.192 / 32.768: árvore 70,900 / 358,750 / 1.606,250 µs; referência 1.493,350 / 23.349,800 / 370.252,050 µs. Gráfico linear com origem zero e escala própria por par, explicitamente rotulada. Barras mostram razão árvore/referência; valores absolutos permanecem escritos.
- Contexto: Ryzen 7 5800X + RX 7700 XT, Windows 11, MSVC Release /O2, sem LTO/PGO, afinidade 0xFF00, prioridade High; mundo sintético irregular ~10% dinâmico; preparo de movimento fora do timer, atualização de proxies dentro da chamada medida; sem rendering/resolução.
- 5 processos por variante, mediana das medianas, A/A. Árvore: warmup/amostras 20/200, 20/200, 10/100; referência 5/40, 2/12, 1/4. Quantidades confirmadas no código `d61094c`, não inferidas de código novo. Contadores, frequência e temperatura não medidos.
- Contraponto de mesmo CSV: dense cluster 4.096, árvore 2.944,450 µs × referência 5.991,150 µs. Resultado de kernel/algoritmo, **não FPS de um jogo**. Não certifica main atual. Brutos comprimidos, hashes e sumários estão no diretório versionado da baseline; não foram reexecutados.

### Ensaio B — PERF-01, v0.6.4

- Fonte: [docs/audits/2026-11-29-perf01-baseline.md](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/docs/audits/2026-11-29-perf01-baseline.md), lido integralmente.
- Base `c10e28b`, coletor `ec00ed9`; não é medição de v0.6.6/7D. Seleção editorial: exploração 1440p P50 0,388 ms, P99 0,507 ms, VRAM local estável reportada a 1440p 131,4 MiB. O último valor é consumo DXGI, não memória exclusiva do renderer.
- Ryzen 7 5800X, RX 7700 XT 12 GB, 32 GB RAM, Windows 11 Pro 26300, driver 32.0.32029.2010, MSVC 19.44.35228, SDK 10.0.26100.0. Profiling otimizado, LTO/PGO e GPU validation OFF, VSync OFF, loop livre, culling ON, raster nativo 2560×1440, shadow 2048² PCF 3×3, prioridade High, afinidade 0xFFFF.
- Exploração: 5 A + 5 A/A; processo 8 s, warmup 2 s, 6 s analisados. Mediana das estatísticas por processo A; loop inclui Present, fence e eventos. Não confundir com tempo GPU ou FPS exibidos pelo monitor.
- Limites: janela curta e cena simples, sem RT/reconstrução/FG; clocks, temperatura e preempções não medidos. Gate P95/P99 aberto por instabilidade em outro cenário. Os brutos da campanha são referenciados apenas em caminhos locais pelo relatório; esta sessão confirmou o texto versionado, **não** a integridade dos arquivos locais ou a execução original. Valores são atribuídos ao relatório e não reivindicados como reprodução independente.
- 120 FPS → 1000/120 ≈ 8,33 ms é orçamento aritmético. Não confirmamos uma única meta atual de 120 FPS fixos em 1440p: visão atual e PERF-01 têm metas distintas/futuras. Nenhuma meta foi convertida em resultado alcançado.

## Capturas reais e processamento

Originais fixados em `76d22e1`, baixados sem alterar a engine:

| Asset local | Origem | Entrega / contexto |
| --- | --- | --- |
| `assets/agi-engine/village-{800,1600}.webp` | `docs/releases/evidence/v0.5.3/01_mill_tower_and_sails.png` | Captura histórica 1600×900; imagem de capa. |
| `assets/agi-engine/collision-{800,1600}.webp` | `docs/releases/evidence/v0.5.3/02_collision_debug_view_square.png` | Captura histórica 1600×900; contornos físicos no vilarejo. |
| `assets/agi-engine/lab-960.webp` | `docs/releases/evidence/v0.6.6/lab-connected-debug.png` | Captura histórica 960×540; `--pose` inicia pausado, mostra montagem de corpos/juntas e não prova simulação dinâmica. |

Sem recortes, composição ou conteúdo inventado. Redimensionamento proporcional e WebP q0,86 pelo canvas do Chrome; `srcset`, `sizes`, dimensões reservadas e lazy fora da capa. [images.json](images.json) registra SHA-256 dos originais, derivados, dimensões e bytes. Originais foram abertos e inspecionados. Capturas do portfólio são evidência diferente, em `screens/`.

Origem/licenças dos elementos visuais: `assets/LICENSES.md` lido; Kenney e Poly Haven (CC0), cgltf (MIT), stb_image (MIT/Unlicense). Não se atribui produção manual de assets ao autor da engine.

## Testes documentados versus executados

- **Históricos:** `docs/V0_4_SCALABLE_PHYSICS.md` relata 11/11 CTest em Debug/Release/Profiling/Distribution e validação por oráculos. `tests/SpatialPhysicsTests.cpp`, `tests/ProfilerPublicationTests.cpp` (contratos descritos na ADR), `tests/DodgeTests.cpp`, `tests/CMakeLists.txt` e handoff D fundamentam escopo de validação. Presença de testes não é prova de execução nesta sessão.
- **Históricos com gate:** GPU diagnostics retorna 77 quando falta infraestrutura; nada aqui declara PIX/RGP/DRED ou TSan certificados. Gameplay D aguarda pessoa; gravidade lateral segue reprovada.
- **Nesta sessão:** somente portfólio (auditoria de navegador, cinco viewports, links, teclado, no-JS, comparação visual e Lighthouse). Relatório e resultados reais no [README de validação](README.md).
