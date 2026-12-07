# Evidências — Etapa 06 / Vale Verde

2026-12-07 (America/Sao_Paulo). Portfólio: feat/portfolio-v2, base aprovada f0cbf88fbaf14efa93aa1cc3c089213f6d22808b. Commit de entrega: o commit que contém esta seção. Escopo exclusivo: estudo do Vale Verde e CTA na prancha existente. Sem merge, publicação ou Etapa 07.

## Entrega

- projects/vale-verde/index.html: nove capítulos estáticos, índice, três diagramas editoriais (arquitetura, fluxo de receita e persistência), comparação 2D/HD-2D e quatro imagens reais.
- case-study.css reutilizado, sem mudança. Extensões locais em projects/vale-verde/vale-verde.css: escala de pixels, comparação, tons de papel e demonstração. Nenhum framework, JS ou dependência nova de runtime.
- Home: apenas quatro linhas de CTA inseridas na prancha Fazendinha; Jogar e GitHub direto preservados. Hero, histórico, scripts, CSS compartilhado e estudo AGI Engine inalterados.
- [VALE_VERDE_SOURCES.md](VALE_VERDE_SOURCES.md): commits, matriz de afirmações, imagens, licenças e limitações. [SOURCE_EXCERPTS.md](SOURCE_EXCERPTS.md): recortes técnicos dirigidos. [branches.json](branches.json), [workflow-runs.json](workflow-runs.json) e [hd2d-ci.json](hd2d-ci.json).

## Versões e arquitetura

- main **1e7dbc9c4a246de2383ad3fdaab367177b27e4b0**, HD-2D **84a439e7ace1eab7c3368efdc29f5708ad5070f2**, experimento inicial **619b008c6fbbcc0c77e2c0e51561d6e083a2ce38**. Referências confirmadas, sem alteração da Fazendinha.
- Demo pública: WASM 434.738 B, hash Git blob idêntico à main. Workflow aprovado e verificação direta do artefato sustentam o recorte publicado. [game/publication.json](game/publication.json).
- Arquitetura pública: JS recebe teclado/mouse, chama exports C do WASM; Game mantém estado e avança regras; rasterizador Rust produz RGBA 480×270; JS apresenta via Canvas 2D, JSON para HUD e fila SFX para Web Audio. FAZ1 passa pela memória linear e vai ao localStorage por perfil. O diagrama não atribui ECS à main.
- HD-2D: crate Bevy dependente do mesmo núcleo; Game em SimResource e Update serial encadeado; nativo/WebGPU comprovados pelo Cargo e cfg no código. Não publicado. Experimentos e planos separados.
- Decisões: simulação única para dois frontends (ADRs 0001/0002), formato FAZ1 (0006), geração procedural de arte/áudio (0008). Alternativas verificadas nas ADRs, com custos e limitações.

## Responsividade e acessibilidade

[browser-checks.json](browser-checks.json), Chrome 158.0.8127.108, escala 1, contextos touch/mobile em 390 e 320 px:

| Viewport | Home | Vale Verde | AGI Engine | Sem JS |
| --- | --- | --- | --- | --- |
| 1920×1080 | PASS | PASS | PASS | PASS nas três |
| 1440×900 | PASS | PASS | PASS | PASS nas três |
| 768×1024 | PASS | PASS | PASS | PASS nas três |
| 390×844 | PASS | PASS | PASS | PASS nas três |
| 320×568 | PASS | PASS | PASS | PASS nas três |

Sem overflow global ou elemento de main fora da largura; imagens carregadas com dimensões reservadas; sem erros/avisos de console, falhas de request ou respostas HTTP ≥400. Índice, âncoras, nove capítulos, links por Tab e foco visível verificados nos estudos; CTA da home navega por Enter. Conteúdo e navegação preservados sem JS nos cinco tamanhos. Reduced motion: scroll auto e zero animações/transições. Nenhum iframe, vídeo ou script nos estudos; nenhuma requisição de WASM/MP4 pelo Vale Verde.

Todos os links internos do estudo responderam 200 sob /portfolio/. [external-links.json](external-links.json): 38 URLs de navegação/fontes por HEAD, todas 200. A URL canônica futura do novo estudo foi excluída: a página não foi publicada.

## Regressão da AGI Engine e preservação

- Fonte e binários: [source-preservation.json](source-preservation.json) compara com a base aprovada. **237 arquivos existentes preservados**, normalizando LF/CRLF nos textos e comparando binários byte a byte. Inclui integralmente case-study.css, style.css e projects/agi-engine/index.html. O único delta do HTML da home é o CTA de quatro linhas.
- Topbar e hero: screenshots idênticos em pixels nos cinco tamanhos. AGI, experiência, tecnologias, contato, Cerne e par de pranchas finais mantêm HTML e dimensões idênticos. Seu deslocamento vertical após a prancha da Fazendinha pode mudar, por consequência legítima do CTA.
- AGI: passou nos cinco viewports, console, imagens, teclado, âncoras e sem JS. Sem mudança no CSS compartilhado, não se repetiu Lighthouse da AGI nem auditoria geral anterior.

## Lighthouse

Mesmo método da Etapa 05: Lighthouse 13.7.0, Chrome headless novo por execução, GPU desabilitada na auditoria, Node 24.12.0, Windows, servidor local com gzip e atraso uniforme de 100 ms por resposta. Defaults mobile e desktop-config, throttling **simulado**, três execuções por página/perfil, sem outra auditoria de navegador concorrente. Configuração efetiva registrada nos JSONs; o comentário desatualizado do script local da etapa anterior não alterava a configuração, que é simulate. A cópia arquivada em tools tem o comentário correto.

| Página / perfil | Performance | A11y | Best Practices | SEO | CLS mediano | LCP mediano |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home / mobile | 100 | 100 | 100 | 100 | 0,018383 | 973 ms |
| Home / desktop | 100 | 100 | 100 | 100 | 0,009747 | 423 ms |
| Vale Verde / mobile | 100 | 100 | 100 | 100 | 0,006559 | 1.419 ms |
| Vale Verde / desktop | 100 | 100 | 100 | 100 | 0,009280 | 538 ms |

**Todas as 12 execuções deram 100 nas quatro categorias**, TBT 0 e nenhum run warning. Metas P≥95 e CLS<0,05 cumpridas em laboratório. Transferência inicial: home 269.610 / 354.983 B (mobile/desktop); estudo 229.060 B nos dois. Estudo não baixa o jogo. [lighthouse-compare.json](lighthouse-compare.json) agrega os 12 relatórios lh-*.json com configuração e auditorias.

Comparação com Etapa 05 aprovada: home CLS idêntico nas medianas; LCP mobile 968 → 973 ms e desktop 423 → 423 ms. Variação pequena de laboratório, sem inferir regressão causal por 5 ms. Estas métricas são do portfólio, não da Fazendinha; não são resultados de campo/produção.

## Capturas e inspeção visual

36 arquivos em screens/: aberturas das três páginas nos cinco viewports, home/prancha nos cinco, estudo completo nos cinco, capítulos de arquitetura/sistemas/arte/persistência/demo em 1440 e 390 e uma captura completa sem JS. Aberturas nos cinco e recortes editoriais foram abertos para inspeção.

- Estudo: [desktop](screens/vale-verde-1440x900.png), [tablet](screens/vale-verde-768x1024.png), [mobile](screens/vale-verde-390x844.png), [320 px](screens/vale-verde-320x568.png).
- Página completa: [1440 px](screens/vale-verde-1440x900-full.jpg), [390 px](screens/vale-verde-390x844-full.jpg), [sem JS](screens/vale-verde-390-no-js.jpg).
- Diagramas: [arquitetura mobile](screens/chapter-arquitetura-390.png), [gameplay desktop](screens/chapter-sistemas-1440.png), [persistência desktop](screens/chapter-persistencia-1440.png).
- Arte: [comparação e inverno](screens/chapter-arte-1440.png). Home: [prancha mobile](screens/home-farm-390x844.png). Regressão: [AGI 390 px](screens/agi-engine-390x844.png).

As duas capturas públicas 2D conservam PNG 480×270; imagens históricas HD-2D são WebP 1280×720 q0,86 sem corte. Capturas, dimensões, hashes e proveniência detalhados em VALE_VERDE_SOURCES.md e game/publication.json. Não se gerou imagem artificial do jogo.

## Validação do jogo e limitações

Smoke nesta sessão: demo em contexto temporário sem acesso aos saves do usuário; criar slot, andar, entrar na casa, recarregar e Continuar retomando a mesma área. O WASM servido é idêntico ao versionado na main. Sem playtest completo, benchmarks ou execução das suítes Rust/JS do jogo.

STATUS HD-2D relata 57/57 testes núcleo, 51/51 HD e sete suítes JS aprovadas localmente; isso é histórico. O CI atual do SHA consultado falhou no Clippy e pulou unidade; docs e formatação HD passaram. A publicação não afirma CI integralmente verde. Há bugs e regras pendentes, aprovação visual e manual, travadas web e memória Vulkan em investigação, hardware modesto não medido. Living Agriculture e novas cadeias continuam planos.

Sem Safari/Firefox, leitor de tela, aparelho físico ou medição de campo. Arte HD em imagens históricas não comprova todo upgrade atual. Licença geral não foi encontrada; OFL da Fira Sans identificada. A inspeção da Fazendinha foi somente leitura; nada foi publicado ou enviado àquele repositório.

## Reprodução

Scripts exatos em tools/. Os scripts operam a partir da raiz deste workspace, com checkout github-pages e dependências de auditoria externas em .audit-tools (Playwright 1.65.2, Lighthouse 13.7.0 e chrome-launcher transitivo), sem instalar dependências no site.

Para repetir, copie os .mjs de tools/ para .audit-tools/, ajuste o caminho do executável Chrome se necessário, e prepare a base com git archive do SHA aprovado em .audit-tools/etapa06-before. node .audit-tools/checks6.mjs inicia servidores 5136/5137, valida e os encerra; node .audit-tools/lh6-run.mjs executa Lighthouse separado, também com servidor próprio. links6.mjs verifica URLs; preservation6.mjs confere arquivos; inspect-game6.mjs documenta a captura pública e a reencodificação histórica. Não execute verificações de navegador simultaneamente ao Lighthouse.

As tentativas iniciais de servidor/Chrome em ambientes isolados não conseguiram se comunicar; não produziram resultados considerados válidos. A matriz final foi executada com servidor e Chrome no mesmo contexto. O script de matriz foi corrigido para ignorar imagens ocultas já existentes na home e encerrar seus processos depois de gravar o resultado; nenhuma correção no site foi necessária a partir das verificações.
