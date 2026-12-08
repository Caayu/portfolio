# Cerne — fontes técnicas da Etapa 07

Data da inspeção: 2026-12-07, America/Sao_Paulo. Portfólio em feat/portfolio-v2, base aprovada f006f9586d697098a9f75552f842c07d093e9af8. Cerne inspecionado exclusivamente em leitura: **main@e56db49a975b6abef84792e0a403c4dfabc54999**, confirmado pelo conector GitHub e pela cópia local. Nada enviado ou modificado no Cerne; nenhuma dependência instalada, compilação ou suíte executada nele.

## Versão e estado

- O commit documental e56db49 registra a validação do Windows sobre **ad1e865525f6209adbb1cf067e0f18753ab86ee2**, pai do commit analisado.
- package.json registra 0.2.0. A pasta docs/release/v1.0 é preparação, não release. `git ls-remote --tags origin` retornou sucesso sem tags; GET /repos/Caayu/cerne-dev/releases retornou []. Critérios 4 e 5 de release continuam abertos: decisão editorial/residuais e revisão de mérito humana ou independente.
- Alvo principal mantido: Windows 11 x64. Outros sistemas permanecem implementados sem manutenção/testes atuais. Apple M5 ARM64 tem validação histórica em f6eae90, anterior a correções integradas no Windows.
- [repository-state.json](repository-state.json) e [historical-validation.json](historical-validation.json) registram estado e artefatos. Estes últimos são históricos, não resultados de testes desta sessão.

## Matriz de afirmações

Todos os caminhos abaixo pertencem ao [SHA analisado](https://github.com/Caayu/cerne-dev/tree/e56db49a975b6abef84792e0a403c4dfabc54999). A página oferece links diretos fixados por arquivo; [SOURCE_EXCERPTS.md](SOURCE_EXCERPTS.md) contém somente recortes dirigidos de código.

| Afirmação / decisão | Fontes | Limite da leitura |
| --- | --- | --- |
| Formação local, Gameplay Engineering, C++20, Unreal externa | README.md; CLAUDE.md; src/content/baseline.ts | Não executa a engine no navegador; práticas e ponte CLI externas. Sem alegar resultados pedagógicos ou uso por alunos. |
| React 19, TS estrito, Vite, CodeMirror 6, Zustand | package.json; CLAUDE.md | São tecnologias do Cerne, não dependências adicionadas ao portfólio. |
| Conteúdo tipado separado de componentes e persistência | src/content/schema.ts; src/content/lessons/index.ts; CLAUDE.md, Arquitetura | Conteúdo não importa features/pages/storage; learning puro. TypeScript autorado e pacotes JSON são caminhos documentados, sem inventar uma ADR sobre arquiteturas alternativas. |
| Progresso e histórico de benchmark separados | src/storage/db.ts; src/storage/store.ts; src/storage/backup.ts; src/features/performance/history.ts | IndexedDB cerne e cerne-benchmarks. Sessão de debugger efêmera. Relatório importado não prova autoria ou domínio. |
| 14 áreas, pré-requisitos, conceitos e projeto | src/content/curriculum.ts; src/content/concepts.ts; src/content/projects.ts; src/learning/recommend.ts | 14 áreas planejadas não equivalem a currículo integralmente produzido. Recomendações verificam pré-requisitos ao menos estudados, não exigem domínio de tudo. |
| Quatro evidências e nível exibido | src/learning/mastery.ts, evidence e levelOf | Estudada: todas as seções; compreensão: tudo respondido e média ≥0,8; prática: todos exercícios verified ou self com requisitos + evidências obrigatórias de campo; domínio: última avaliação ≥0,85. levelOf exige compreensão para o rótulo praticada; diagnóstico pode dominar antes de estudar. Não são travas sequenciais. |
| Revisão e adaptação | src/learning/srs.ts; src/learning/adaptive/graph.ts; competence.ts; diagnosis.ts | Variante SM-2, evidências por conceito e cálculos do registro, sem eficácia comprovada. |
| Produzido/revisado/validado/publicado | src/content/lessons/index.ts; docs/editorial/lote-10/RELATORIO.md; docs/release/v1.0/VALIDACAO-WINDOWS.md | Relatório registra 38/38 revisadas, assistidas por IA. Estrutura e compilação não certificam mérito pedagógico. Planejadas sem conteúdo, registro produzido disponível localmente, sem release oficial. Não foi lido o currículo integral. |
| 22 Workbenches e 19 programas associados | src/workbenches/catalog.ts; provenance.ts; docs/fase-2/RELATORIO.md; CLAUDE.md | 6 memória + 5 CPU + 5 concorrência + 6 rendering. Investigações ligam tentativas a conceitos, não marcam domínio de aulas. |
| Três experimentos escolhidos | memory/aos-soa/model.ts; cpu/cache/model.ts; rendering/transforms/model.ts, sob src/workbenches | AoS/SoA calcula linhas distintas, não tempo/cache física. Cache simplifica um nível, sem latência/prefetch/TLB/coerência. Transformações calculam matrizes e divisão por w, não GPU. |
| Compilação externa | src/features/editor/compilerExplorer.ts | API godbolt.org explícita por clique; GCC x86-64, flags C++20/-O1/warnings/pthread. Sem rede há autoavaliação, não resultado fictício. |
| Runtime nativo | cli/localExecutor.ts; cli/toolchains.ts; cli/process.ts; src/runtime/contract.ts; report.ts; verdict.ts | Objetos separados → link → casos; stdout/stderr/veredito JSON. MSVC/Clang/GCC conforme instalado, sanitizers confirmados por controles. Sem isolamento; confiança explícita. Descendentes podem escapar da limpeza. |
| Sandbox | cli/sandbox/profile.ts; container.ts; sandboxExecutor.ts; README.md | Sem rede/root/capabilities/mounts host, rootfs RO/tmpfs/limites/seccomp. Compartilha kernel; ptrace mantido por LSan. Sem garantia absoluta, sem fallback nativo. |
| GDB real | src/debug/contract.ts; src/features/debugger/connection.ts; cli/debugger/server.ts; session.ts; gdb.ts; docker/debugger | HTTP loopback, origem + Bearer, operações enumeradas, stream de JSON por linha (não presumir WebSocket/SSE), GDB/MI + Python. Alvo Linux na arquitetura Docker. |
| Limites do debugger | README.md; src/debug/contract.ts; docs/fase-1c/RELATORIO.md | Thread da parada; std:: evitado; otimização; snapshots sem reverse; stdin prévio; 20 s desconectado, 15 min inativo, 1 h total. Sem sanitizers combinados. |
| 31 benchmarks | src/performance/experiments/index.ts e benchmark/memory/parallel/compiler.ts; docs/fase-3/RELATORIO.md | 6 + 9 + 7 + 9. Nativo e sandbox distintos; não atribuir PMU/GPU/cache misses onde indisponíveis. |
| Correção antes da medição e amostras | cli/bench/engine.ts; src/performance/harness.ts; stats.ts; analysis.ts; validate.ts | Processo por rodada; warmup separado; nenhuma amostra removida seletivamente; variante inválida perde tempos. Bootstrap 2.000 de rodadas, mínimo seis; médias de lote. |
| Gráfico de colisões | docs/fase-3/resultados/investigacao-1-inicial-win32-x64.cerne-benchmark.json; docs/fase-3/RELATORIO.md | Um ambiente, n=512. [benchmark-extract.json](benchmark-extract.json) registra hash, plano, valores e medianas recalculadas independentemente a partir das amostras. Não foi executado benchmark novo. |
| Windows recente e Container.remove | docs/release/v1.0/VALIDACAO-WINDOWS.md; evidencias/validacao-win32-x64-ad1e865.json; cli/sandbox/container.ts | Oito portões PASS históricos; portabilidade é registro adicional, não nono portão. Corrida medida, vínculo com falha original inferido, asserção original não reproduzida. |
| Windows/Apple históricos | docs/fase-3/VALIDACAO-WINDOWS.md; RELATORIO.md; validacao-win32-x64.json; validacao-darwin-arm64.json | JSON da Fase 3 é c901be6, não o mais recente. Apple f6eae90 não revalida mudanças posteriores. Backup e releitura Windows → Mac pendentes. |

## Dados apresentados

Gráfico: colisões, n=512, produzido em 2026-12-04T08:10:05.553Z. Ryzen 7 5800X, Windows 11 Pro 10.0.26300, x64; nativo Clang 22.1.3 -O2; 10 rodadas × 5 amostras/variante, warmup 120 ms, região mínima 5 ms, ordem aleatória, seed de ordem 1. Uma amostra é média de lote. Medianas extraídas: 103.939,285714 ns, 30.266,578947 ns, 38.093,333333 ns. Arredondamento para duas casas em µs. Barras com origem zero e escala comum, larguras 100%, 29,12%, 36,65%. Intervalos e razões vêm de derived; três medianas foram recalculadas das amostras, sem usar derived como cálculo. Valores em n=64 sustentam a observação de que a grade pode perder; nenhum comparativo entre Ryzen e Apple foi calculado.

Validação recente: 2029 testes aprovados/685 ignorados, Runtime 146/114, Sandbox 69, Debugger 343/2, Performance 84, navegador 185/0. Ignorados correspondem aos registros e não são promovidos a PASS individuais. Ver JSON histórico. Relatório da correção: 67/150 ciclos com janela antiga; após correção 150 sem margem ≤0; cerca de 600 ciclos não reproduziram a asserção original; 15 testes determinísticos, 9 falhas antes/15 aprovados depois. São afirmações do relatório, não novas medições.

## Proveniência das imagens

[images.json](images.json) registra caminho fixado, SHA-256, dimensões, tamanho e transformação. Cinco WebP reais foram copiados byte a byte; somente o detalhe do debugger foi recortado e reencodado (q0,92). Nenhuma imagem artificial ou tela reconstruída. Os originais usados foram abertos para inspeção.

| Asset local | Origem no Cerne | Versão e contexto |
| --- | --- | --- |
| assets/cerne/aos-soa.webp | docs/fase-2/experimento-aos-soa.webp | 1440×1000, fb3d0a8/Fase 2, relatório de 03/12/2026, Apple M5. Capa e experimento de memória. |
| assets/cerne/cache.webp | docs/fase-2/experimento-cache.webp | 1440×1000, mesma fase. Cache modelada, não medição física. |
| assets/cerne/transformacoes.webp | docs/fase-2/experimento-transformacoes.webp | 1440×1000, mesma fase. Rendering matemático didático. |
| assets/cerne/debugger.webp | docs/fase-1c/05-cpu-assembly.webp | 1680×1050, e132a38/Fase 1C, relatório de 03/12/2026. GDB 15.1, alvo AArch64 Linux em Apple M5; não captura Windows. |
| assets/cerne/debugger-detail.webp | Derivada da anterior | Região x1046/y119/634×931, variáveis/stack/Assembly; sem alteração de valores. |
| assets/cerne/performance.webp | docs/fase-3/capturas/03-comparacao.webp | 1440×1000, Fase 3, Apple M5, tela registra 04/12/2026; roteiro curto com warmup 20 ms. SHA exato da captura não comprovado, disponível no SHA analisado. Números não correspondem ao gráfico Ryzen. |

Busca dirigida também encontrou telas de aulas da revisão Unreal (docs/editorial/lote-10/unreal/telas/14 e 15); a tela 15 foi inspecionada, mas não selecionada porque a revisão de respostas é menos útil para explicar as fronteiras de execução do que as cinco figuras escolhidas. Não foi localizada captura isolada de painel no inventário de imagens do repositório; não se inventou uma. A captura de frame budget existente na home foi preservada e não foi reatribuída à versão atual.

Autoria independente de Caio Henrique assistida por IA, sustentada por CLAUDE.md, relatórios editoriais e coautoria nos commits. Não se atribui criação exclusivamente humana. Não foi identificada licença geral para redistribuição irrestrita de todo o projeto; assets são do repositório do proprietário solicitante e foram reutilizados no seu portfólio com origem explícita.

## Validação atual e limites

Resultados atuais de responsividade, regressão, links e Lighthouse estão em [README.md](README.md) e nos JSONs desta pasta. Medem o portfólio servido localmente em /portfolio/, sem publicação. Sem nova auditoria de segurança, revalidação dos oito portões, leitor de tela, aparelho físico, Safari/Firefox ou comprovação pedagógica. Os estudos AGI Engine e Vale Verde e os estilos compartilhados são preservados; a home recebe somente o CTA do Cerne.
