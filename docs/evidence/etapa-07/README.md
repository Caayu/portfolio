# Evidências — Etapa 07 / Cerne

Entrega exclusiva do estudo técnico em projects/cerne e CTA na prancha existente. Base do portfólio f006f9586d697098a9f75552f842c07d093e9af8; branch feat/portfolio-v2. Não publicado. Sem merge ou Etapa 08.

## Entrega e fontes

- Nove capítulos estáticos em projects/cerne/index.html, quatro diagramas fundamentados, três experimentos de Workbench, rotas C++ remoto/nativo/sandbox, integração GDB e Performance Lab. Gráfico de colisões com medianas verificadas nas amostras do JSON histórico Ryzen, sem benchmark novo. Cinco capturas originais WebP e um detalhe real; 486.864 bytes de assets no total, imagens fora da capa com lazy loading e dimensões reservadas.
- Conteúdo completo e índice sem JS; metadados próprios e URLs relativas compatíveis com /portfolio/. case-study.css e style.css não alterados, CSS específico local; nenhum framework ou dependência nova no runtime.
- Home recebe o CTA. Um teste de clique encontrou a legenda posicionada cobrindo a área transparente do aside no desktop. position:relative somente no aside do Cerne corrige a ordem de pintura, mantendo dimensões, captura, texto e link GitHub. Não houve redesenho da prancha.
- [CERNE_SOURCES.md](CERNE_SOURCES.md): matriz de afirmações, decisões, proveniência, estado editorial e limitações. [SOURCE_EXCERPTS.md](SOURCE_EXCERPTS.md): recortes dirigidos. [images.json](images.json), [benchmark-extract.json](benchmark-extract.json), [repository-state.json](repository-state.json).

## Cerne: histórico separado dos testes atuais

Cerne main e56db49a975b6abef84792e0a403c4dfabc54999, confirmado por conector GitHub e clone de leitura. Nenhuma instalação, build, suite, gate ou programa do Cerne executado; árvore limpa ao fim. Nenhum push para aquele projeto.

O relatório recente registra oito portões PASS no Windows em ad1e865, em 06/12/2026. [historical-validation.json](historical-validation.json) contém os registros recentes e os anteriores Windows c901be6 / Apple f6eae90, sem tratá-los como testes desta sessão. Windows 11 x64 é o alvo mantido; outros sistemas têm compatibilidade histórica sem manutenção atual. Sem tag/release oficial. Mérito pedagógico independente e decisões editoriais seguem abertos.

Container.remove(): mecanismo medido e correção real, promessa compartilhada e confirmação limitada por inspect; causa da asserção original inferida, pois ela não foi reproduzida na investigação. Dados de validação e da corrida foram lidos dos artefatos, não medidos novamente.

## Responsividade, navegação e regressão

[browser-checks.json](browser-checks.json): Chrome 158.0.8127.108, escala 1, contexto mobile/touch nos dois menores tamanhos para a matriz com JS.

| Viewport | Home | Cerne | AGI Engine | Vale Verde | Sem JS |
| --- | --- | --- | --- | --- | --- |
| 1920×1080 | PASS | PASS | PASS | PASS | PASS nas quatro |
| 1440×900 | PASS | PASS | PASS | PASS | PASS nas quatro |
| 768×1024 | PASS | PASS | PASS | PASS | PASS nas quatro |
| 390×844 | PASS | PASS | PASS | PASS | PASS nas quatro |
| 320×568 | PASS | PASS | PASS | PASS | PASS nas quatro |

Sem overflow global ou descendente de main fora da largura; imagens carregadas, dimensões declaradas, sem erro/aviso de console, request falhada ou HTTP ≥400. Índice, âncoras e nove capítulos nos três estudos. Todos os 87 links do Cerne alcançados por Tab com foco visível (contorno ≥2 px), nos cinco tamanhos; 65 na AGI e 77 no Vale Verde. CTA por Enter com JS e clique sem JS. Reduced motion no Cerne: scroll auto, nenhuma animação/transição. Nenhum iframe, vídeo ou script nos estudos; sem requisições WASM/MP4.

Dez URLs internas do Cerne responderam 200 sob /portfolio/, incluindo imagens e documentos. [external-links.json](external-links.json): 41 URLs de navegação/fontes, todas 200 por HEAD. Canônica futura excluída, pois a página não foi publicada.

[source-preservation.json](source-preservation.json): **309 arquivos existentes preservados** contra a base aprovada, normalizando CRLF/LF para texto e comparando binários byte a byte. Apenas index.html e quatro documentos de acompanhamento são exceções previstas. Na home, delta limitado ao CTA e ao atributo de ordem de pintura do aside. Hero e topbar idênticos em pixels nos cinco tamanhos; AGI, Vale Verde, experiência, tecnologias, contato e par de pranchas finais mantêm HTML e dimensões. Não foi repetido Lighthouse dos estudos anteriores: nenhuma mudança em seus arquivos ou estilos compartilhados e regressões aprovadas.

## Lighthouse

Mesma metodologia da Etapa 06: Lighthouse **13.7.0**, Node **24.12.0**, Windows, Chrome headless novo por execução com GPU desabilitada. Servidor gzip local em /portfolio/, atraso uniforme de 100 ms por resposta. Defaults mobile e desktop-config, throttling **simulado**, três execuções por página/perfil, sem outra auditoria de navegador concorrente. Configuração efetiva, dados brutos e run warnings nos 12 lh-*.json; agregado em [lighthouse-compare.json](lighthouse-compare.json).

| Página / perfil | Performance | A11y | Best Practices | SEO | CLS mediano | LCP mediano | TBT mediano |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home / mobile | 100 | 100 | 100 | 100 | 0,018383 | 981 ms | 0 ms |
| Home / desktop | 100 | 100 | 100 | 100 | 0,009747 | 417 ms | 0 ms |
| Cerne / mobile | 99 | 100 | 100 | 100 | 0 | 1.881 ms | 23 ms |
| Cerne / desktop | 100 | 100 | 100 | 100 | 0,030093 | 624 ms | 0 ms |

**Todas as 12 execuções cumprem Performance ≥95 e CLS<0,05**, sem run warning. Demais categorias 100 em todas. Transferência inicial: home 269.669/355.042 B (mobile/desktop); Cerne 293.768 B nos dois. O detalhe do debugger só é baixado ao abrir o link.

Comparação dirigida com a Etapa 06: home LCP mobile 973 → 981 ms, desktop 423 → 417 ms; CLS mediano idêntico, transferência +59 B. Variação pequena de laboratório, sem atribuir causalidade a milissegundos isolados. Métricas são do portfólio, não performance da plataforma Cerne, de seus programas C++ ou de campo/produção.

## Capturas e inspeção

43 arquivos em screens/: aberturas das quatro páginas nos cinco tamanhos; home/prancha nos cinco; Cerne completo nos cinco; seis capítulos em 1440 e 390; página completa sem JS em 390. Aberturas do Cerne nos cinco e recortes de arquitetura, performance e prancha foram abertos para inspeção. Os cinco originais selecionados do Cerne também foram abertos antes da incorporação.

- Aberturas: [desktop](screens/cerne-1440x900.png), [tablet](screens/cerne-768x1024.png), [mobile](screens/cerne-390x844.png), [320 px](screens/cerne-320x568.png).
- Estudo completo: [1440 px](screens/cerne-1440x900-full.jpg), [390 px](screens/cerne-390x844-full.jpg), [sem JS](screens/cerne-390-no-js.jpg).
- Diagramas e leitura: [arquitetura mobile](screens/chapter-arquitetura-390.png), [debugger desktop](screens/chapter-debugger-1440.png), [performance mobile](screens/chapter-performance-390.png).
- Home: [prancha desktop](screens/home-cerne-1440x900.png), [prancha 320 px](screens/home-cerne-320x568.png). Regressões: [AGI mobile](screens/agi-engine-390x844.png), [Vale Verde mobile](screens/vale-verde-390x844.png).

## Reprodução e limitações

Scripts exatos em tools/. Rodar da raiz deste workspace, com checkout github-pages, Node 24 e dependências de auditoria externas em .audit-tools (Playwright 1.65.2, Lighthouse 13.7.0 e chrome-launcher transitivo). Copiar os .mjs para .audit-tools; ajustar Chrome se necessário. Nenhum desses scripts é carregado pelo site.

Preparar .audit-tools/etapa07-before por git archive da base f006f9586d697098a9f75552f842c07d093e9af8 (index.html, style.css, case-study.css, app.js, malha.js, projects, assets e favicon.svg). checks7.mjs inicia e encerra servidores 5136/5137; preservation7.mjs compara arquivos; links7.mjs confere URLs; lh7-run.mjs inicia servidor e executa lighthouse7.mjs. Não rodar outra auditoria de navegador junto de Lighthouse.

prepare7.mjs lê .audit-tools/cerne-readonly no SHA fixado para copiar WebPs, recortar detalhe, extrair evidências e conferir medianas; não instala nem executa o Cerne. O bruto de benchmark permanece no repositório de origem com hash e URL registrados; intervalos e razões são atribuídos a derived, sem alegar nova inferência estatística nesta sessão.

Tentativa inicial de archive excedeu o buffer ao incluir todas as evidências antigas; a baseline final inclui só os arquivos necessários ao site. Tentativa inicial de navegador em ambiente restrito teve localhost bloqueado; nenhuma medição dessa tentativa foi usada. Os testes finais usam Chrome e servidor no mesmo contexto. O teste inicial de clique detectou a sobreposição do figcaption, corrigida e revalidada. Um refinamento de seletor CSS manteve links das legendas em linha; os screenshots finais correspondem à versão corrigida.

Sem leitor de tela, Safari/Firefox, aparelho físico ou medição de produção. Capturas históricas não comprovam visual atual inteiro do Cerne; nenhuma certificação de segurança ou mérito pedagógico é inferida. Não houve revalidação dos oito portões nem auditoria geral dos estudos anteriores. Commit de entrega: o commit que contém este relatório. Push somente para feat/portfolio-v2; sem merge, publicação ou Etapa 08.
