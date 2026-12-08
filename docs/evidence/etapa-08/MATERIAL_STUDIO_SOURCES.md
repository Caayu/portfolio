# AGI Material Studio — fontes, decisões e limites

Consulta dirigida em 2026-12-07 (America/Sao_Paulo), exclusivamente para a Etapa 08 do portfólio. Repositório inspecionado via conector GitHub em leitura; somente cópias de fontes e assets foram gravadas na área de auditoria do portfólio. Nenhuma dependência, build, suíte Rust/Node, aplicação desktop ou provedor foi executado. Sem alteração no projeto analisado.

## Referência confirmada

- [main@2f660aa0cb854f7aa6033aff4fd76f16db52cf25](https://github.com/Caayu/agi-material-studio/tree/2f660aa0cb854f7aa6033aff4fd76f16db52cf25), confirmado pela API de branches. Commit inicial de 30/11/2026; versão documentada 0.1.0, também em package.json, core e configuração Tauri.
- [README](https://github.com/Caayu/agi-material-studio/blob/2f660aa0cb854f7aa6033aff4fd76f16db52cf25/README.md), [AGENTS](https://github.com/Caayu/agi-material-studio/blob/2f660aa0cb854f7aa6033aff4fd76f16db52cf25/AGENTS.md), [VALIDATION](https://github.com/Caayu/agi-material-studio/blob/2f660aa0cb854f7aa6033aff4fd76f16db52cf25/docs/VALIDATION.md) e [ROADMAP](https://github.com/Caayu/agi-material-studio/blob/2f660aa0cb854f7aa6033aff4fd76f16db52cf25/docs/ROADMAP.md) lidos. Baseline candidata, não release desktop validada. A consulta encontrou zero runs de Actions e nenhuma release. Não é prova de inexistência de testes privados.
- [repository-state.json](repository-state.json) preserva versão e resultados da consulta. Desenvolvimento independente assistido por ferramentas de IA, sem atribuição exclusivamente humana de decisões ou implementação.

## Matriz de afirmações

Todos os caminhos abaixo pertencem ao SHA fixado acima.

| Capítulo | Arquivos | Evidência e limite |
| --- | --- | --- |
| 01 — motivação | README.md; src/main.tsx; crates/material-core/src/lib.rs | Workbench PBR; três origens: fixtures sintéticas, importação e provedor opcional. Não há reconstrução física exata de uma fotografia. |
| 02 — arquitetura | crates/material-core/Cargo.toml e src/lib.rs; src-tauri/src/main.rs; src/main.tsx; src/Viewer.tsx | Core Rust independente de Tauri/rede, image e Rayon; host IPC com spawn_blocking, estado ativo e provedor. React/TypeScript/Three.js na interface. Vite isolado não substitui o host; sem core WASM. |
| 03 — pipeline | Maps::synthetic, Maps::from_image, blur, lum, normals, png, zip em lib.rs; src/preset.mjs | Lanczos3; luminância linear; filtros de caixa separáveis com janelas deslizantes; height centrado em 0,5; Sobel com escala física; metallic por categoria/cor; roughness parametrizada; AO aproximado em oito direções. PNG RGB8/gray8/gray16; ZIP com seis mapas e manifesto; presets normalizados separadamente. |
| 04 — inspeção | src/Viewer.tsx; Inspector em src/main.tsx; Maps::audit e stats | RoomEnvironment + PMREM; modos PBR/neutro/albedo; tiling 3×3 e guias; RMSE escalar (albedo luminância, normal canal Y). Sem aprovação automática ou auditoria vetorial completa. FPS só durante rotação, não benchmark de compute. |
| 05 — decisões | main.rs Active/prepare/generate/export_package; lib.rs Maps/PNG; Viewer.tsx DataTexture | Separação core/host; PNG integral e height u16 contra preview até 512²; reprocessamento a partir de bytes originais. Trade-offs inferidos da implementação: integração a validar, cópias/base64 e memória, preview limitado, origem retida em RAM. Não foram inventadas alternativas históricas. |
| 06 — estado | README.md; docs/VALIDATION.md; blocos #[test] do core e host; src-tauri/tauri.conf.json | README: Node 4/4 históricos, sintaxe TS/TSX em 4 arquivos. Rust/Tauri não executados naquela entrega; build Vite completo, WebGL, desktop e Gemini sem validação completa. bundle.active=false; nenhum instalador entregue. |

## Divergências e evidência posterior dentro do recorte

O quadro inicial de VALIDATION enumera cinco testes do core e um parser do host. A inspeção do código fixado encontra 15 testes no core (5 básicos + 10 oráculos) e 10 no host. Não há log de execução destes 25 testes na documentação consultada. A redação distingue testes escritos, resultados históricos e verificação estática atual.

O mesmo commit também contém audit/S01-viewer-pbr.png e audit/S01/{albedo,normal,roughness,metallic,ao,height}.png com manifest.json. A captura mostra um renderer com o caso de calibração; o manifesto registra métricas. Isso é evidência pontual além do quadro inicial, sem ambiente/protocolo/logs suficientes para declarar concluídos os gates de integração, PNGs de outros casos, fotografias, renderer ou desktop. Como main continua no commit inicial, não se encontrou entrega posterior na branch consultada.

## Imagens e verificação dos artefatos

Originais em [audit/S01](https://github.com/Caayu/agi-material-studio/tree/2f660aa0cb854f7aa6033aff4fd76f16db52cf25/audit/S01) e [captura S01](https://github.com/Caayu/agi-material-studio/blob/2f660aa0cb854f7aa6033aff4fd76f16db52cf25/audit/S01-viewer-pbr.png). Uso no estudo autorizado pelo pedido explícito do proprietário. Nenhuma imagem artificial foi criada. Não se presume licença geral de redistribuição além do uso solicitado.

- Captura integral 2880×1840, convertida para WebP qualidade 0,90; sem recorte. Legenda registra main@2f660aa, synthetic S01 e limite da evidência.
- Seis PNGs 1024² copiados byte a byte. Height permanece gray16, inclusive no link de ampliação. As amostras da página são imagens reais; não são fundos CSS simulando mapas.
- [images.json](images.json): URLs imutáveis, SHA-256 de entrada/saída, dimensões e transformações. [material-png-checks.json](material-png-checks.json): verificação independente dos PNGs existentes com zlib e reconstrução dos filtros PNG. Todos os pixels correspondem ao S01: albedo 230,230,230; normal 128,128,255; roughness 13; metallic/AO 255; height 32768 em 16 bits. Isso verifica os arquivos, não reexecuta o pipeline do projeto.
- Manifesto histórico: bordas e interior com RMSE zero nos mapas constantes; correlação indefinida. Esse caso analítico não demonstra classificação de materiais reais nem medição de altura fotográfica.

## Limitações mantidas

4K experimental; PNGs integrais via IPC em base64 e múltiplas cópias. Entrada até 100 MiB, quadrada, dimensões até 8192; saídas 1024/2048/4096. Teto de entrada não garante memória suficiente. Preview de displacement reduzido a até 512², filtro nearest e malha subdividida, enquanto exportação preserva resolução integral. Sem cancelamento, biblioteca persistente ou exportação individual nativa. Alguns parâmetros legados não alteram o core. Normal/convenções ainda precisam de validação integrada. Sem alegações de AAA, 120 FPS, precisão de scanner, produção ou instalador validado.

## Entrega no portfólio

projects/material-studio/index.html e material-studio.css, seis capítulos, arquitetura e fluxo HTML/CSS, contato de seis mapas reais e três decisões verificáveis. case-study.css intacto. CTA na prancha original, sem substituir imagem ou GitHub. Validação atual do portfólio separada em [README.md](README.md).
