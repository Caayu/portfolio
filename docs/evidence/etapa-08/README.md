# Evidências — Etapa 08 / Material Studio e VendaGuard

Entrega exclusiva de dois estudos, seis capítulos cada, e dois CTAs nas pranchas existentes. Base aprovada 75c6ca39d69a095ef6ecc4c68ac772fc81b55fc3, branch feat/portfolio-v2. Cinco estudos de caso completos na branch. Sem merge, publicação ou Etapa09.

## Fontes, versões e decisões

- [MATERIAL_STUDIO_SOURCES.md](MATERIAL_STUDIO_SOURCES.md): main@2f660aa, v0.1.0 candidata; núcleo Rust separado de Tauri/rede, precisão/exportação versus preview, reprocessamento da imagem original. S01 real e limites do histórico. [material-png-checks.json](material-png-checks.json) verifica os seis PNGs existentes, sem executar o projeto.
- [VENDAGUARD_SOURCES.md](VENDAGUARD_SOURCES.md): main@4cc8bb2, encerramento v0.3.1; server-first, monorepo proporcional, gate quantitativo e aprovação visual. Baseline inicial e resultados posteriores por rota preservados como momentos distintos. LCP/TBT/CLS históricos pertencem ao VendaGuard.
- [repository-state.json](repository-state.json): confirmação dos heads, configuração Tauri e consulta da CI histórica do VendaGuard. Logs filtrados confirmam 248 E2E+1 skip, Vitest210 no Linux e engines80; encerramento discrimina Firefox40 e WebKit40. Não foram reexecutadas suítes dos produtos.
- [images.json](images.json): URL imutável, dimensões, bytes e SHA-256 de originais/derivados; nenhuma imagem artificial. Uso das capturas versionadas solicitado pelo proprietário. As composições VendaGuard mostram dados demonstrativos. A home mantém as capturas aprovadas, inclusive v0.3.0 do VendaGuard.
- Conteúdo estático, dois CSS locais pequenos, nenhum framework, dependência ou JavaScript novo no runtime. case-study.css e style.css intactos.

## Verificações atuais do portfólio

[browser-checks.json](browser-checks.json), [browser-new-checks.json](browser-new-checks.json), [validation-summary.json](validation-summary.json).

| Viewport | Home | Material Studio | VendaGuard | AGI Engine / Vale Verde / Cerne | Sem JS |
| --- | --- | --- | --- | --- | --- |
| 1920×1080 | PASS | PASS | PASS | PASS | PASS |
| 1440×900 | PASS | PASS | PASS | PASS | PASS |
| 768×1024 | PASS | PASS | PASS | PASS | PASS |
| 390×844 | PASS | PASS | PASS | PASS | PASS |
| 320×568 | PASS | PASS | PASS | PASS | PASS |

Chrome 158.0.8127.108, escala1, contexto mobile/touch nos dois menores tamanhos da matriz com JS. 30 casos com JS e 30 sem JS. Sem overflow de página/elementos, console com erro/aviso, requestfailed, HTTP≥400 ou imagem ausente. Dimensões declaradas e decode confirmado. Seis capítulos/âncoras e metadados individuais dos novos estudos verificados; conteúdo integral sem JS, navegação por links reais. Todos os links dos novos estudos passaram por Tab com :focus-visible e outline≥2px; CTAs acionados por Enter na home. Reduced motion sem animações nos estudos.

O diagrama Material Studio recebeu um ajuste de clareza: o caminho opcional do provedor fica no host, antes do processamento CPU. A primeira rodada de Lighthouse também revelou CLS de 0,097621 em uma execução mobile do VendaGuard. aspect-ratio:auto nas capas deixava a altura sem reserva garantida antes da carga. Os CSS locais agora declaram 36/23 e 8/5. Os cinco viewports, teclado, recursos e sem JS de ambas as páginas foram revalidados, e dez testes com imagens deliberadamente retidas confirmaram dimensões idênticas antes/depois do decode ([cover-reservation.json](cover-reservation.json)). Screenshots correspondentes atualizadas. Não houve alteração posterior nos HTML/CSS medidos pelo Lighthouse.

[contrast-checks.json](contrast-checks.json): nove pares texto/fundo do tema, dos acentos locais e do CTA, todos ≥4,5:1. Cálculo por luminância relativa sRGB sem arredondar a decisão. Complementa as auditorias do Lighthouse; não certifica contraste dentro das capturas dos produtos.

34 URLs internas locais 200 sob /portfolio/, incluindo páginas, imagens e documentação. [external-links.json](external-links.json): 30 links externos clicáveis 200. As URLs canônicas futuras não são links de navegação: o primeiro verificador também as consultou e recebeu 404, esperado antes da publicação. A checagem foi corrigida para verificar âncoras clicáveis; canonical/og:url foram validados contra o caminho local. Publicação não foi realizada.

## Preservação e regressões

[preservation-before.json](preservation-before.json) registra hashes de todos os arquivos da base. 390 arquivos existentes preservados byte a byte; as únicas alterações preexistentes autorizadas são index.html e os quatro documentos de estado. Home: remoção dos dois CTAs novos reproduz exatamente a marcação das pranchas anteriores (espaços normalizados). GitHub e imagens preservados. Hero/topbar idênticos em pixels em todos os cinco tamanhos; conteúdo/dimensões de experiência, demais seções e três pranchas anteriores idênticos. Nos três estudos anteriores, main e dimensões idênticos, navegação/recursos e sem JS aprovados.

Lighthouse anterior não repetido: arquivos e CSS compartilhado permaneceram intactos. Cerne mobile LCP1881ms, histórico da Etapa07, registrado para investigação na Etapa13; nenhuma correção ou nova medição do estudo nesta etapa.

## Lighthouse — medição local do portfólio

Mesma metodologia das Etapas05–07: script lighthouse7.mjs reutilizado sem alterar parâmetros, três execuções por página/perfil, Chrome com perfil limpo em cada execução, configuração padrão mobile e desktop Lighthouse, throttling simulado. Servidor /portfolio/ com gzip para texto/fontes, cache600s e atraso100ms por resposta. Execução isolada após encerrar os testes de navegador; sem medições concorrentes. Dados de laboratório, não de produção ou métricas dos projetos analisados.

| Página / perfil | Performance mediana | A11y / BP / SEO | CLS mediano | LCP mediano | TBT mediano |
| --- | --- | --- | --- | --- | --- |
| home / mobile | 100 | 100 / 100 / 100 | 0.018383 | 955 ms | 0 ms |
| home / desktop | 100 | 100 / 100 / 100 | 0.009747 | 406 ms | 0 ms |
| material-studio / mobile | 99 | 100 / 100 / 100 | 0.005888 | 2156 ms | 0 ms |
| material-studio / desktop | 100 | 100 / 100 / 100 | 0.016770 | 609 ms | 0 ms |
| vendaguard / mobile | 99 | 100 / 100 / 100 | 0.027289 | 1857 ms | 0 ms |
| vendaguard / desktop | 100 | 100 / 100 / 100 | 0.029925 | 566 ms | 0 ms |

A rodada inicial com CLS acima da meta foi preservada em lighthouse-initial/ (inclui o resumo inicial, sem ocultar a falha). Após corrigir a reserva das capas, foram repetidas as três execuções de cada perfil dos dois estudos. A home não mudou e conserva suas seis medições válidas. Todas as 18 execuções finais: P≥95, CLS<0,05 e A11y/BP/SEO100, sem run warnings. [lighthouse-compare.json](lighthouse-compare.json) contém rodadas, medianas, ambiente e configuração. Relatórios JSON individuais lh-*.json preservados.

## Screenshots e inspeção visual

63 screenshots em [screens/](screens/): aberturas das seis páginas nos cinco tamanhos; novas páginas completas nos cinco; pranchas da home; capítulos de arquitetura/pipeline/inspeção/validação e design/desempenho/qualidade em1440/390; versões sem JS em390. Inspeção das aberturas, pranchas, diagramas e recortes editoriais feita visualmente. Screenshots longas servem como trilha completa, sem substituir os detalhes legíveis e links aos originais.

- [Material Studio desktop](screens/material-studio-1440x900-full.jpg), [mobile](screens/material-studio-390x844-full.jpg), [pipeline](screens/material-studio-pipeline-1440.jpg), [arquitetura final](screens/material-studio-arquitetura-1440.jpg).
- [VendaGuard desktop](screens/vendaguard-1440x900-full.jpg), [mobile](screens/vendaguard-390x844-full.jpg), [design system](screens/vendaguard-design-1440.jpg), [desempenho](screens/vendaguard-desempenho-1440.jpg).
- [Home — pranchas desktop](screens/home-pranchas-1440.jpg) e [mobile](screens/home-pranchas-390.jpg).

## Reprodução

Ferramentas em [tools/](tools/), usando apenas as dependências de auditoria já existentes fora do runtime do site. Copiar scripts para .audit-tools na pasta pai do checkout github-pages, como nas etapas anteriores. prepare8 baixa somente assets fixados, converte screenshots, preserva PNGs e extrai a base aprovada por git archive. assets8 verifica os PNGs e cria recorte real. checks8 serve base/atual e testa a matriz; ONLY=material-studio executa o recorte dirigido. links8 verifica links externos clicáveis. lh8-run reutiliza lighthouse7 e serve o site na mesma configuração aprovada.

## Limites e encerramento

Material Studio permanece protótipo candidato, sem gate integrado Rust/Tauri/Vite/WebGL/desktop/Gemini ou instalador validado comprovado. VendaGuard entrega fundação/identidade/DS, sem motor de monitoramento. Nenhuma chamada paga, credencial, instalação de dependências ou modificação nos repositórios analisados. Leitor de tela real não foi testado nesta etapa; Lighthouse e teclado não equivalem a certificação WCAG. Ambos os projetos são independentes assistidos por IA.

Commits separados por estudo e commit final de documentação/validação na branch solicitada; hashes registrados em commits.json e no relatório final após criá-los. Push somente para origin/feat/portfolio-v2. Etapa09 não iniciada.
