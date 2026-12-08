# Status — Portfolio 2.0

## Etapa 11.1 — Hero Reimagined: publicado por determinação do proprietário; aprovação artística e polimento em aberto

- 2026-12-08, America/Sao_Paulo. Base cde0d54c3945d75ce443c6cc74a9fea528bba7e8, feat/portfolio-v2. Commits 4e25eba (renderizador e escultura), bd52a96 (hero reconstruído), 85af72f (resolução nativa, regulador, fallback) e o commit que contém esta seção (evidências e documentação). Hero anterior preservado no histórico. Etapa 12 não iniciada.
- **Publicação:** durante a etapa o proprietário determinou o deploy imediato. A `main` avançou por fast-forward de 4bb0454 para 85af72f, sem commit de merge nem reescrita; o GitHub Pages concluiu o build nesse commit e https://caayu.github.io/portfolio/ serve o hero novo. Conferido em produção: homes PT/EN com WebGL2 ativo em desktop e mobile emulado, laboratório, estudos, sitemap e PDFs respondendo 200. Foi ao ar todo o conteúdo das etapas 01–11.1, inclusive currículos e traduções cuja aprovação editorial não estava registrada. Capturas, medição de quadros e documentação foram concluídas depois do deploy, a pedido.
- Direção escolhida entre três estudos: "Pilha" — torre axonométrica de quatro estratos (interface, serviços, dados, computação) ao lado do nome em dois andares; a assinatura "Da interface ao hardware" é a própria figura. Composição medida em unidades do corpo do nome; mobile e tablet com composição própria. Detalhes em DESIGN_DIRECTION.md.
- Tecnologia: renderizador WebGL2 próprio (GLSL ES 3.00, instanciado, mapa de sombra, MSAA), sem biblioteca, só no hero; 326 instâncias (294 em telas estreitas). Tudo novo isolado em hero/ e carregado apenas pelas homes. Do style.css saíram somente as regras do hero anterior; nucleo.js, nucleo-core.js e a imagem antiga foram removidos. Laboratório toroidal, malha.js/malha-core.js, estudos, currículos, textos, links, SEO e i18n intactos.
- Nitidez: buffer igual à caixa do canvas em pixels do dispositivo, com orçamento de 3,6 MP (2,4 MP em telas estreitas) e regulador com teste reversível. O hero anterior era um bitmap fixo de 620×430 reamostrado em todas as densidades (1,11× a 2,2×).
- Movimento e interação: entrada de ≈ 2,3 s sem bloquear leitura ou links; ciclo de requisição de 11,5 s que percorre os quatro estratos e ecoa nas legendas e no ponto do nome; arrastar, tocar, apontar e três alternâncias de texto, todos com equivalente por teclado. Laço contínuo só com o hero visível, a aba ativa e movimento permitido.
- Degradação: sem JavaScript, sem WebGL2 ou com WebGL só por software aparece a mesma figura como imagem estática, com layout idêntico; com movimento reduzido, quadro estático interativo.
- Quadros medidos (12 s por configuração, Chrome headless com GPU real, fonte de quadros de 120 Hz): intervalo P50 8,3 / P95 8,4 / P99 8,5 ms em 10 configurações de 320×568 @2x a 4K @2x, script ≤ 0,2 ms por quadro no P99, ≈ 3% da thread principal, nenhum quadro acima de 20 ms; buffer nativo em todas (até 1632×2011, 3,28 MP). Com CPU desacelerada 6×: script ≤ 0,9 ms no P99, ≈ 20% da thread principal, intervalo máximo 16,7 ms.
- Lighthouse, método anterior, 3 execuções por perfil, dois caminhos: com WebGL2, mobile P 97 / LCP 1125 ms / TBT 202 ms (PT) e desktop P 100 / LCP 464 ms; com `--disable-gpu` (imagem estática), mobile P 96 / LCP 2776 ms e desktop P 99 / LCP 903 ms. Base: mobile P 100 / LCP 1500 ms, desktop P 100 / LCP 547 ms. Acessibilidade, boas práticas e SEO 100 nas 36 execuções; CLS máximo 0,017; P ≥ 95 e CLS < 0,05 cumpridos. Regressões registradas: TBT simulado no mobile com WebGL2 (0 → ≈ 200 ms) e LCP simulado do fallback no mobile (1,50 → 2,78 s, acima de 2,5 s), este encaminhado à Etapa 13.
- Transferência: scripts do hero 7.067 → 25.435 B (gzip), CSS do hero 5.303 B; a imagem estática (90 ou 203 KB) só é baixada no fallback, antes eram 55 KB sempre. Página mobile medida pelo Lighthouse: 311 → 279 KB com WebGL2, 369 KB no fallback.
- Testes: 156/156 verificações em navegador (composição em 8 viewports nas duas homes, política de execução, ponteiro, teclado, perda de contexto, regulador, movimento reduzido, sem JS, sem WebGL2), 11/11 testes de unidade e regressão pixel a pixel de tudo o que não é hero contra a base: 84 comparações, 67 idênticas, 14 com até 0,001% dos pixels e 3 (seção de projetos) com diferença média abaixo de um nível de cor.
- Limitações: todas as medições de quadros vêm de uma única máquina com GPU de desktop rápida, em Chrome headless sem monitor; nenhum aparelho modesto, celular físico, outro motor ou leitor de tela foi avaliado; regulador validado só com atrasos artificiais. Nenhuma taxa de quadros é prometida.
- Em aberto: aprovação artística definitiva e polimento com o proprietário; LCP do fallback (Etapa 13). [Evidências, capturas, métricas e reprodução](evidence/hero-reimagined/README.md).
- Correção após a publicação (2026-12-08), a pedido do proprietário: na seção de experiência das homes, o título "Fidúcia SCM" usava a regra de cartaz `.career-lead h3` (itálico 900, caixa alta, até 6rem), herdada de quando era a primeira entrada, e destoava das demais empresas. A regra foi removida; o título segue o padrão `.career h3` das outras. Homes com `style.css?v=11.2`. Publicada no mesmo dia com confirmação do proprietário: `main` avançou por fast-forward de 85af72f para e722fdc e o GitHub Pages concluiu o build nesse commit.

## Etapa 11 — complemento profissional concluído tecnicamente; quatro candidatos para revisão

- 2026-12-08, America/Sao_Paulo. Base d7ebb7d96c8591cc4b64be5bd4f663b95b56d557, feat/portfolio-v2. Fonte autorizada: complemento fornecido diretamente pelo proprietário. Entrega no commit que contém esta seção, push somente na branch; sem merge/publicação ou Etapa 12.
- Pendências profissionais das etapas 02/04/10/11 encerradas: disponibilidade para novas oportunidades, cinco cargos desejados, inexistência de experiência anterior a abril de 2019, correção para mais de sete anos de trajetória, formação acadêmica não concluída (omitida), português nativo, inglês avançado autodeclarado e LinkedIn confirmado. Mais de sete anos se refere à trajetória desde abril de 2019, sem soma de tempo empregado ou inferência de continuidade.
- Quatro PDFs candidatos, duas páginas A4 cada: Software Engineering PT/EN e Gameplay Engineering PT/EN. Fonte JSON e gerador compartilhados, idiomas/contatos e 12 vínculos reutilizados. Software prioriza experiência web/financeira; Gameplay explicita transição e investigação independente assistida por IA, com AGI Engine, Vale Verde, Cerne e laboratório. Sem emprego fictício em estúdio, senioridade profissional em jogos, domínio de Unreal, fluência ou certificação inventados.
- Homes PT/EN com dois downloads no respectivo idioma e LinkedIn, GitHub e e-mail. Disponibilidade confirmada e afirmações anteriores corrigidas no texto e metadados. Hero mantém a composição/DOM; CSS, app.js, renderer e outras 12 páginas intactos. LinkedIn tem estrutura correta; conteúdo não validado porque acesso automatizado indisponível.
- Oito páginas renderizadas/inspecionadas; pypdf/pdfplumber concordam em texto/ordem; links anotados e geração byte a byte idêntica. Sem placeholders/imagens/cortes. PDFs tratados como binários pelo Git. Quatro candidatos substituem os dois caminhos legados de desenvolvimento, sem publicação anterior desses caminhos.
- 20 casos de homes nos cinco viewports com/sem JS, oito downloads reais por teclado, quatro cenários de cópia simulada e 43 links locais HTTP200. Sem overflow/sobreposição dos controles, erros/avisos ou falhas de recursos/imagens; foco/Tab/Enter e fallback sem JS aprovados. Lighthouse dirigido às homes, método anterior; resultados finais em evidence/etapa-11/complemento/README.md.
- Lighthouse final: 12 execuções somente nas homes PT/EN, mobile/desktop, três por combinação; 100 nas quatro categorias em todas, CLS máximo 0,019415 e zero run warnings. Medianas LCP PT mobile1355ms/desktop502ms, EN mobile1354ms/desktop511ms; metas cumpridas em laboratório. Não repetidas as 84 execuções da Etapa10.
- [Confirmações](evidence/etapa-11/complemento/OWNER_CONFIRMATIONS.md), [revisão editorial](evidence/etapa-11/CV_CONTENT_REVIEW.md), [evidências](evidence/etapa-11/complemento/README.md) e [fontes/reprodução](cv/README.md). Aprovação editorial integral das traduções e dos quatro candidatos permanece com o proprietário; autorização de publicação futura separada. Sem envio de e-mail, testes em ATS comercial, aparelho físico, outros motores ou leitor de tela.

## Etapa 11 — concluída tecnicamente na branch; currículos candidatos aguardam aprovação editorial

**Entrega inicial histórica em d7ebb7d:** os dois candidatos e as pendências abaixo foram substituídos/resolvidos pelo complemento profissional registrado acima; não representam o estado corrente dos quatro currículos.

- Data: 2026-12-08 (America/Sao_Paulo). Base aprovada 855e51c70fce67daea04c0d9e11c1b9f7a07c0b2, feat/portfolio-v2. Entrega no commit que contém esta seção; push restrito à branch. Sem merge, publicação ou Etapa 12.
- Dois PDFs candidatos PT-BR/EN-US, duas páginas A4 cada, texto selecionável, uma coluna e seis links por idioma. Fonte editável docs/cv/content.json e gerador ReportLab reproduzível. 12 experiências em ordem decrescente por término, cargos/períodos/responsabilidades preservados, Cadmus distintas e sobreposições sem justificativas inferidas. Três projetos independentes assistidos por IA; sem experiência fictícia em estúdios, métricas ou liderança inventadas.
- Formação/certificados/idiomas omitidos por falta de confirmação. Sem quantidade exata de anos no currículo. Aprovação editorial do proprietário e harmonização de mais de oito anos nas homes/metadados antes da publicação permanecem pendentes, junto de histórico anterior a abril de 2019 e dados profissionais opcionais.
- Contato nas duas homes: downloads identificados por idioma/PDF, GitHub, mailto e cópia consistentes com henrycay@outlook.com. LinkedIn omitido sem URL confirmada. Sem JS, downloads/mailto continuam ativos e cópia fica oculta. Nenhuma mensagem enviada ou entrega/recebimento alegado.
- PDFs renderizados e quatro páginas inspecionadas; pypdf/pdfplumber confirmam conteúdo e ordem de leitura, sem placeholders/cortes, links anotados e geração byte a byte idêntica. Não há certificação ATS universal, PDF/UA ou teste em serviço ATS.
- 20 casos nas homes (cinco viewports, com/sem JS), oito downloads por teclado, quatro cenários de Clipboard API simulada e 41 links locais HTTP200; sem overflow, sobreposição dos controles, erros/avisos ou falhas de recursos/imagens. Tab/Enter/foco aprovados. Outras 12 páginas, renderer e 917 arquivos existentes fora do escopo preservados; hero e conteúdo anterior ao contato intactos.
- Lighthouse somente nas duas homes: 12 execuções finais, três por idioma/perfil mobile/desktop; 100 nas quatro categorias em todas, CLS máximo0,020028 e zero run warnings. Medianas LCP: PT mobile1346ms/desktop501ms, EN mobile1408ms/desktop502ms. Método anterior reutilizado; sem repetir 84 execuções da Etapa10. Resultados locais, sem alegação de campo.
- [Evidências e screenshots](evidence/etapa-11/README.md), [revisão de conteúdo](evidence/etapa-11/CV_CONTENT_REVIEW.md) e [fontes/reprodução](cv/README.md). Chrome/Windows com mobile emulado; aparelho físico/outros motores/leitor de tela não avaliados. Publicação depende de autorização futura.

## Etapa 10 — concluída tecnicamente na branch; editorial final pendente

**Atualização de 2026-12-08:** cronologia, disponibilidade e cargos desejados confirmados pelo proprietário e aplicados nas homes PT/EN. Inglês avançado autodeclarado não equivale a revisão humana nativa. Aprovação editorial integral das traduções continua pendente.

- Data: 2026-12-08 (America/Sao_Paulo), base dc88123d45faba1409248fd7029e432071c65381, feat/portfolio-v2. 14 páginas: sete PT-BR preservadas e sete EN-US estáticas sob en/. Sem merge, publicação ou início da Etapa 11.
- Home, cinco estudos e seis capítulos do laboratório traduzidos, com atributos acessíveis, controles, estados e mensagens. Mesmos cargos/períodos, limites, autoria e números históricos. Revisão em duas passagens por IA, sem alegação de falante nativo humano; aprovação editorial final do proprietário pendente.
- Seletor PT/EN por links reais, idioma atual explícito, teclado/foco e página correspondente sem JS; âncora preservada por melhoria progressiva. CSS/fontes/43 assets únicos; malha-core.js e algoritmos intactos. SVGs explicativos com uma geometria e dois vocabulários selecionados por fragmento CSS.
- SEO localizado em todos os pares: canonical, hreflang recíproco, x-default PT e sitemap com 14 destinos futuros. 148 caminhos relativos de recursos nos 14 HTMLs verificados, incluindo /portfolio/en/. Não se alegou publicação.
- Matriz final: 140 casos nos cinco viewports com/sem JS, 274 links locais, sem overflow/sobreposição/console/recursos/imagens com falha; sete pares com estrutura/IDs e comandos preservados; quatro fórmulas com notação decimal localizada. Bancada e mensagens PT/EN verificadas; nove testes matemáticos PASS; 280 comparações do canvas idênticas à base.
- Lighthouse: 84 execuções (14 páginas, mobile/desktop, três cada). Performance 99–100; demais categorias mínimos 100/100/100; CLS máximo 0,030783, metas cumpridas em todas; 0 warnings. Método anterior reutilizado; medição local do portfólio, sem auditoria geral da Etapa 13.
- [Evidências, screenshots, glossário e manutenção](evidence/etapa-10/README.md). Expansão do inglês registrada separadamente. Chrome/Windows e mobile emulado; aparelho físico/outros motores/leitor de tela não avaliados. Pendências profissionais anteriores preservadas. A 459f4d7, B ff0b8d4, C f7a5046 e commit D que contém esta seção; push restrito à branch autorizada.

## Etapa 09 — concluída na branch; não publicada

- Data: 2026-12-07 (America/Sao_Paulo). Base aprovada 072e95c8d0ce6692caaccac0961354d51a3c36fd, branch feat/portfolio-v2. Commits incrementais de núcleo/interação, laboratório e evidências. Sem merge/publicação ou Etapa 10.
- lab/toroidal-knot/index.html: seis capítulos técnicos com equações da implementação, diagramas SVG estáticos e versões verticais mobile. Cinco modos: curva, seções, malha, superfície iluminada e retícula; normais selecionadas, tesselação, teclado, mouse/toque e reset. Matemática/projeção/renderização compartilhadas em malha-core.js; código da bancada não carregado na home. case-study.css e os cinco estudos intactos.
- Auditoria confirma 96×18=1.728 vértices/faces, r=0,44, canvas 620×430 e região 360×360. Documenta diferença finita, eixo auxiliar fixo (não Frenet), winding para dentro, fechamento modular, ortográfica, escala residual da matriz plana, Painter, luz de dois lados não Lambert convencional, retícula por pixel e faixas de impressão.
- Baseline real antes do candidato: Retícula P50/P95/P99 7,10/9,00/9,70 ms; Malha 6,00/7,20/8,90 ms. Hardware, navegador, resolução e DPR identificados, 60 aquecimentos e 300 amostras por condição. Dois ensaios posteriores em três blocos, com dados brutos e instrumentação separada. Cache reduz kernel de aproximadamente 0,7 para 0,4 ms; a repetição reduz medianas totais, mas apresenta caudas heterogêneas e controle Malha instável. Interferência observada de outros diagnósticos impede conclusão causal firme; candidato não incorporado. Extração não alegada como speedup. [Método e resultados](evidence/etapa-09/PERFORMANCE.md).
- Nove testes matemáticos PASS: equações, periodicidade, normalização/ortogonalidade, estabilidade, contagens/índices/fechamento, winding, normais, raio, finitude, rotações e determinismo. Cinco tesselações incluindo extremos da bancada, com tolerâncias explícitas.
- Home e laboratório nos cinco viewports, 10 casos com JS e 10 sem JS, sem overflow ou falhas de console/recursos em funcionamento normal. Teclado, setas/Home, Tab/foco, ativação do link, mouse, toque emulado, rolagem vertical/cancelamento, reduced motion, fallback por módulo/contexto indisponível e 13 links internos 200. Oito entradas agrupadas em um RAF; sem desenho em repouso. As 40 comparações de pixels do canvas (2 modos × 4 poses × 5 tamanhos) são iguais à base; caixas do hero/canvas preservadas. Capturas dos diagramas atualizadas após corrigir a face destacada para ligar quatro vértices reais do esquema.
- DPR 1/2/3 em desktop/mobile emulado: bitmap e padrão invariantes, nitidez limitada à resolução fixa, custos medidos separadamente; sem expansão indiscriminada por DPR². 54 arquivos existentes de estudos/ativos/CSS/app preservados por comparação de conteúdo; nenhuma auditoria anterior repetida.
- Lighthouse: três execuções por página/perfil, 12 no total. Performance mediana 100 nos quatro perfis (runs 99–100), demais categorias 100 em todos, CLS máximo 0,019915 e sem warnings. Home mobile/desktop LCP 1257/487 ms, CLS 0/0,009843; laboratório 1105/447 ms, CLS 0,010793/0,018808. TBT e variação entre runs preservados. Metas cumpridas no laboratório local; não equivalem a métricas de campo.
- Evidências, scripts, limitações e screenshots em [etapa-09](evidence/etapa-09/README.md). Sem aparelho físico, outros motores de navegador, leitor de tela ou latência até o monitor medida. Pendências profissionais preservadas. Etapa 13 registra LCP histórico de Cerne 1.881 ms, Material Studio 2.156 ms e VendaGuard 1.857 ms, sem mudanças nessas páginas.

## Etapa 08 — concluída na branch; não publicada

- Data: 2026-12-07 (America/Sao_Paulo). Branch feat/portfolio-v2, base aprovada 75c6ca39d69a095ef6ecc4c68ac772fc81b55fc3. Commits separados por estudo e registro final de validação, sem merge/publicação.
- Dois estudos em projects/material-studio e projects/vendaguard, seis capítulos cada; cinco estudos completos no portfólio. Reuso de case-study.css intacto, estilos específicos locais e conteúdo sem JavaScript. Diagramas de arquitetura e fluxo, PNGs reais de calibração, galeria v0.3.1 e medições históricas rotuladas. Fontes e limites em evidence/etapa-08.
- Material Studio main 2f660aa0cb854f7aa6033aff4fd76f16db52cf25, v0.1.0 candidata, confirmado via GitHub. Core Rust/Rayon independente do host Tauri/React/Three.js; exportação integral gray16 versus preview reduzido; reprocessamento da origem. Node4/4 histórico; 15 testes de core e 10 de host escritos, sem PASS Rust comprovado. S01 pontual não certifica desktop/WebGL/Gemini. Nenhum instalador/release validado, nenhum provedor acionado.
- VendaGuard main 4cc8bb28ed4bb84ffbb38eee613f68bdab90d191, encerramento v0.3.1 prevalece sobre README v0.3.0. Fundação técnica, identidade Fluxo protegido e DS; monitoramento/filas/notificações/checkout seguem futuros. Server-first, monorepo simples e galeria por rotas documentados. CI histórica 52de353 confirmada: três jobs success, 248 E2E+1 skip e engines80 (Firefox40/WebKit40). Aprovação visual do proprietário em 02/12/2026. Nenhuma suíte do produto reexecutada.
- Home alterada somente pelos dois CTAs; capturas/GitHub/composição preservados. 390 arquivos existentes intactos, incluindo CSS compartilhado, scripts e os três estudos anteriores. Hero/topbar idênticos em pixels nos cinco viewports; regressão dirigida das três páginas anteriores sem repetir Lighthouse.
- 30 casos com JS e 30 sem JS nos cinco tamanhos, mais revalidação dos dois estudos após ajuste de diagrama e reserva das capas: sem overflow, erros/avisos de console, falhas de recursos ou imagens. Teclado, foco, âncoras, reduced motion, metadados e URLs /portfolio/ aprovados. 34 URLs internas locais 200; 30 externas clicáveis 200. Nove pares de contraste verificados; demais auditorias de acessibilidade no Lighthouse.
- Lighthouse local, metodologia anterior: três execuções por página/perfil, Chrome limpo, mobile/desktop padrão, throttling simulado, servidor gzip com 100 ms por resposta. home mobile: P100, CLS 0.018383, LCP 955 ms; home desktop: P100, CLS 0.009747, LCP 406 ms; material-studio mobile: P99, CLS 0.005888, LCP 2156 ms; material-studio desktop: P100, CLS 0.016770, LCP 609 ms; vendaguard mobile: P99, CLS 0.027289, LCP 1857 ms; vendaguard desktop: P100, CLS 0.029925, LCP 566 ms. Acessibilidade/boas práticas/SEO100 em todas as 18 execuções; P≥95 e CLS<0,05 em todas, sem run warnings. Medições do portfólio, não dos produtos.
- STATUS, ROADMAP, DESIGN_DIRECTION e CONTENT_PENDING atualizados. Ambos os projetos independentes assistidos por IA explicitados, sem autoria exclusivamente humana inventada. LCP mobile Cerne de 1.881 ms (Etapa07) reservado à Etapa13, sem correção. Pendências profissionais preservadas. Sem alteração dos repositórios analisados, instalação de dependências, serviço pago, internacionalização ou Etapa09.

## Etapa 07 — concluída na branch; não publicada

- Data: 2026-12-07 (America/Sao_Paulo). Branch feat/portfolio-v2, base aprovada f006f9586d697098a9f75552f842c07d093e9af8. Commit de entrega: o que contém esta seção.
- projects/cerne/index.html: nove capítulos estáticos, quatro diagramas HTML/CSS, três Workbenches comprovados, execução C++ por três rotas, GDB real, método de benchmark e gráfico extraído do JSON Ryzen. Cinco capturas históricas reais e um detalhe, com origem e versão. case-study.css intacto; extensões apenas em projects/cerne/cerne.css.
- Cerne analisado somente em leitura: main e56db49a975b6abef84792e0a403c4dfabc54999. Validação recente Windows ad1e865 tem oito portões PASS históricos; Fase 3 Windows c901be6 e Apple f6eae90 separados. Sem tags/releases encontradas; package.json 0.2.0 e critérios de mérito/editoriais abertos. Windows 11 x64 é o alvo principal mantido. Nenhuma suíte do Cerne reexecutada. [Fontes e limites](evidence/etapa-07/CERNE_SOURCES.md).
- Três decisões: conteúdo/motor/persistência separados; consentimento nativo versus isolamento explícito; correção e preservação das amostras no benchmark. Container.remove() documentado com corrida medida, correção, validação histórica e vínculo causal inferido com a asserção original não reproduzida. Desenvolvimento independente assistido por IA explicitado.
- Home: CTA adicionado à prancha existente, GitHub direto preservado. position:relative local no aside evita que a legenda intercepte cliques. Hero/topo idênticos em pixels nos cinco tamanhos; histórico, CSS compartilhado, scripts e os dois estudos anteriores intactos. 309 arquivos existentes preservados, com normalização LF/CRLF para textos e comparação binária dos assets.
- Home, Cerne, AGI e Vale Verde passaram nos cinco viewports e sem JS: sem overflow, erros/avisos de console ou falhas de recursos. Teclado/foco/âncoras e reduced motion verificados; 41 URLs externas 200 e dez URLs internas do Cerne 200 sob /portfolio/. 43 screenshots, com inspeção das aberturas nos cinco e recortes editoriais. [Relatório](evidence/etapa-07/README.md).
- Lighthouse, mesma metodologia aprovada (três execuções por página/perfil): home mobile/desktop Performance 100/100, demais categorias 100; CLS 0,018383/0,009747 e LCP 981/417 ms. Cerne mobile/desktop Performance 99/100, demais categorias 100; CLS 0/0,030093 e LCP 1.881/624 ms. TBT mediano 23/0 ms no Cerne. Todas as execuções cumprem P≥95 e CLS<0,05; sem run warnings. Medições locais do portfólio, não do Cerne nem de produção. Lighthouse anterior não repetido: regressões aprovadas e arquivos compartilhados intactos.
- STATUS, ROADMAP, CONTENT_PENDING e DESIGN_DIRECTION atualizados. Pendências editoriais anteriores preservadas. Commit e push restritos a origin/feat/portfolio-v2, sem merge, publicação, modificação do Cerne ou início da Etapa 08.

## Etapa 06 — concluída na branch; não publicada

- Data: 2026-12-07. Branch feat/portfolio-v2, base aprovada f0cbf88fbaf14efa93aa1cc3c089213f6d22808b. Commit de entrega: o que contém esta seção.
- projects/vale-verde/index.html: nove capítulos sobre gameplay, Rust/WASM, arte e persistência; arquitetura pública, fluxo sistêmico da omelete e ciclo real de save; quatro imagens reais e comparação histórica HD-2D. case-study.css reutilizado sem alteração; CSS específico local. Home recebe somente CTA destacado, preservando Jogar e GitHub direto.
- Fazendinha inspecionada apenas em leitura: main 1e7dbc9c4a246de2383ad3fdaab367177b27e4b0; feat/cozy-hd2d-full-world 84a439e7ace1eab7c3368efdc29f5708ad5070f2; experimento 619b008c6fbbcc0c77e2c0e51561d6e083a2ce38. WASM público 434.738 B idêntico ao da main. 2D publicado separado do Bevy/nativo/WebGPU e das melhorias de persistência da branch. Decisões fundamentadas nas ADRs: simulação única, FAZ1, arte/áudio procedurais. [Fontes](evidence/etapa-06/VALE_VERDE_SOURCES.md).
- Home, Vale Verde e AGI nos cinco viewports: sem overflow/erros/avisos, teclado e conteúdo sem JS aprovados. Reduced motion, imagens, links/âncoras e /portfolio/ verificados. 38 URLs externas 200. Hero/topbar iguais em pixels nos cinco; 237 arquivos existentes preservados, incluindo estudo AGI, CSS compartilhado e scripts. [Evidências e screenshots](evidence/etapa-06/README.md).
- Lighthouse local: **100 nas quatro categorias nas 12 execuções**, mediana de três por página/perfil, mesmo método da Etapa 05. Home mobile/desktop: CLS 0,018383/0,009747, LCP 973/423 ms. Vale Verde: CLS 0,006559/0,009280, LCP 1.419/538 ms. TBT 0. Metas cumpridas em laboratório; não são métricas do jogo.
- Smoke público: criar fazenda, andar, entrar na casa e retomar após recarga, em perfil isolado. Suítes do jogo não executadas; histórico local HD 57/51 testes Rust + sete suítes JS é atribuído aos documentos. CI atual HD falhou em Clippy e pulou unidade; limitações e planos preservados. Licença geral não confirmada; Fira Sans OFL creditada. Autoria independente assistida por IA explicitada.
- Etapa 05 aprovada tecnicamente. Pendências editoriais da 04.1 preservadas. Entrega por commit e push restritos a origin/feat/portfolio-v2. Sem alteração/publicação da Fazendinha, merge na main ou publicação do portfólio. Etapa 07 não iniciada.

## Etapa 05 — concluída na branch; não publicada

- Data: 2026-12-07. Branch `feat/portfolio-v2`, base aprovada `409ac2c6ebdfc664cfaf2675e3d24a1d3197479e`. Commit de entrega: o commit que contém esta seção.
- `projects/agi-engine/index.html`: estudo técnico autoral em nove capítulos, índice sem JS, dois diagramas fundamentados no código, gráfico com dados reais e três capturas históricas identificadas. Estilos reutilizáveis em `case-study.css`, sem dependências novas. Prancha existente ganha CTA destacado e preserva GitHub direto.
- Engine inspecionada exclusivamente em leitura: `main@76d22e13d03dd62ab25d2718c19fbb1722028253`, integração v0.6.7D, CMake 0.6.6; discrepância README v0.2.1/Playground v0.5 explicada. Decisões: duas árvores AABB/fallback, constantes entre passes e publicação do profiler por epochs. Dados v0.4 e PERF-01 v0.6.4 conservam contexto histórico. [Fontes e commits](evidence/etapa-05/AGI_ENGINE_SOURCES.md).
- Home e estudo nos cinco viewports: sem overflow/erros/avisos; teclado, links, imagens, diagramas, reduced motion e conteúdo sem JS aprovados. Hero/topo idênticos em pixels nos cinco; HTML/geometria das demais seções preservados. Uma tabela em 320 px e a quebra de título durante troca de fonte foram corrigidas antes da entrega.
- Lighthouse local, mediana de três por perfil: **100 nas quatro categorias em todas as 12 execuções finais**. Home mobile/desktop: CLS 0,018383/0,009747, LCP 968/423 ms. Estudo mobile/desktop: CLS 0,006566/0,012291, LCP 1.430/532 ms. TBT 0. Método, relatórios e [screenshots](evidence/etapa-05/README.md) arquivados. Metas cumpridas em laboratório, sem alegação de resultado de campo.
- Limites: nenhum teste nativo/benchmark/playtest da engine executado nesta sessão; D aguarda validação manual, gravidade lateral reprovada/congelada, brutos locais do PERF-01 não auditados. Desenvolvimento independente assistido por IA e créditos de assets explicitados. Sem leitor de tela, navegador adicional ou aparelho físico.
- **Etapa 04.1 aprovada tecnicamente; suas pendências editoriais abaixo foram preservadas.** Etapa 06 documentada acima. Entrega por commit e push somente para `origin/feat/portfolio-v2`, sem merge ou publicação. A URL canônica do estudo permanece futura.

## Etapa 04.1 — complementação implementada; conteúdo ainda parcial

**Atualização de 2026-12-08:** o proprietário confirmou que não existem experiências profissionais anteriores a abril de 2019; essa pendência está encerrada. Os 12 vínculos confirmados permanecem. Revisão editorial integral continua pendente. O registro abaixo é histórico.

Complementação Nkey (2026-12-07): responsabilidades e tecnologias confirmadas pelo proprietário e incorporadas ao registro compacto. Evidência pontual em `evidence/etapa-04/refino-conteudo/nkey/`; medições Lighthouse abaixo correspondem à entrega 04.1 anterior a esta alteração textual.

- Data: 2026-12-07. Base: `72db9e63e28dc32b9f38090012c32f38382d98b1`; branch `feat/portfolio-v2`. Commit: o que contém esta seção (`git log -1 --format=%H`).
- 12 experiências: Cadmus 2026 como quinto eixo editorial (eventos/dados), Nkey com Python, RAG, prospecção de leads, chatbots e integrações com WhatsApp, além de cargo, período e remoto; Cadmus 2019–2020 mantida distinta. Sobreposição preservada sem explicações inferidas. Recorte: abril de 2019 a novembro de 2026, apresentado como seleção.
- Fidúcia, Caixa e RD com cargos exatos e responsabilidades complementadas; React Hook Form na act digital; Windows nativo, Angular/bancos, Vue/compras e Liferay/portais na Accenture. Sem atividades ou indicadores inventados.
- Tecnologias em quatro domínios: interfaces, serviços/APIs, eventos/dados e jogos/gráficos. Java, Spring Boot, Kafka, .NET, GraphQL e arquitetura orientada a eventos incorporados. CSS pontual: destaque Cadmus, espaçamento de RD e grade de tecnologias 2×2 (uma coluna no mobile). Hero, visualizador, cinco pranchas, scripts e assets preservados; sem dependências novas.
- Cinco viewports anteriores capturados e inspecionados: sem overflow ou console com erros/avisos; teclado, contraste, reduced motion e conteúdo sem JS verificados. Topo/hero idênticos nos cinco; pranchas idênticas em quatro, com apenas 89 pixels variando 1/255 em 768 px, sem mudança de geometria.
- Lighthouse local, método anterior, mediana de 3: mobile LCP 976 → 977 ms, CLS 0,018383 → 0,018383; desktop LCP 415 → 414 ms, CLS 0,009747 → 0,009747. Todas as categorias 100 em todas as execuções; TBT 0. Transferência inicial +~340 bytes. [Evidências](evidence/etapa-04/refino-conteudo/README.md).
- **Pendências:** confirmação de possíveis experiências anteriores a abril de 2019; revisão editorial do proprietário. Etapa 04 não integralmente validada. Detalhes somente na documentação, sem avisos internos na página.
- Commit e push restritos a `origin/feat/portfolio-v2`. Sem merge, publicação ou início da Etapa 05. Sem nova auditoria geral, leitor de tela, navegador adicional ou aparelho físico.

## Etapa 04 — implementada; validação de conteúdo pendente

**Atualização de 2026-12-08:** vínculos de 2026 já complementados na 04.1; ausência de experiência anterior a abril de 2019 confirmada no complemento da Etapa 11. A lacuna factual está encerrada; revisão editorial integral segue pendente. O registro abaixo é histórico.

- Data: 2026-12-07. Branch: `feat/portfolio-v2`. Base aprovada: `65dd3a11881a1b5573d62f3c02c712de40f5cba3`. Commit da entrega: o commit que contém este estado (`git log -1 --format=%H`).
- Escopo exclusivo: experiência profissional. Site alterado apenas em `index.html` (seção de experiência) e `style.css` (regras dessa seção). Sem dependências novas. Hero, visualizador, cinco pranchas, scripts e assets preservados; comparação de fonte e pixels em [evidence/etapa-04](evidence/etapa-04/README.md).
- Quatro destaques editoriais: Fidúcia SCM (financeira), Caixa Vida e Previdência (arquitetura), RD (interfaces) e Accenture Brasil (multiplataforma). Seis experiências em histórico cronológico compacto, todas visíveis sem expansão. Problemas e implementações reais; sem números, liderança ou cargos inferidos. Conteúdo de gráficos/jogos independentes separado da experiência.
- Identidade existente: preto, lima, magenta, linhas estruturais, contraste entre display e texto, datas/metadados em mono. HTML acessível sem JS, headings e datas semânticos; sem cards corporativos repetidos ou logotipos.
- Verificação técnica: cinco viewports (1920×1080, 1440×900, 768×1024, 390×844, 320×568) capturados e inspecionados; sem overflow/erros/avisos de console. Teclado, âncora móvel, controles do visualizador, reduced motion e dez empresas sem JS verificados. Topo/hero idênticos nos cinco; projetos idênticos em quatro, com diferença residual de rasterização de 101 pixels por 1/255 em 768 px, sem mudança de geometria. Contraste Lighthouse aprovado.
- Lighthouse local, mediana de 3 antes/depois: mobile CLS 0,018383 → 0,018383, LCP 972 → 978 ms; desktop CLS 0,009747 → 0,009747, LCP 425 → 419 ms. Performance, A11y, Best Practices e SEO 100 em todas as execuções. Transferência inicial +~1,7 KB. Relatórios e limites nas evidências.
- **Não integralmente validada:** faltam trabalhos de 2026 ainda não contemplados e confirmação de possíveis experiências anteriores a abril de 2019. A seção declara seleção; A01 tratado parcialmente. Ver [CONTENT_PENDING](CONTENT_PENDING.md). Sem testes com leitores de tela, outros navegadores ou aparelhos físicos.
- Entrega por commit e push apenas para `origin/feat/portfolio-v2`. Sem merge na main, publicação ou início da Etapa 05. Próxima ação: revisão do proprietário e complementação dos dados; nenhuma etapa seguinte autorizada.

## Etapa 03 — concluída

- Escopo: apresentação dos projetos. Sem merge, publicação ou mudança em hero, toro, experiência, tecnologias, contato ou outros repositórios.
- Data: 2026-12-07. Base: `0323c85d9b75cd7435b4f88c78a52361cc380277`. Branch: `feat/portfolio-v2` (push apenas dessa referência).
- Commit da etapa: o commit que contém este estado (`git log -1 --format=%H` na branch).
- Arquivos do site alterados: `index.html` (seção de projetos, sprites, remoção do `dialog`, cache-bust), `style.css` (seção de projetos; regras de carrossel e modal removidas) e `app.js` (catálogo, carrossel e modal removidos; menu e cópia de e-mail preservados). `malha.js` e assets intactos.

### Conceito

“Caderno de pranchas”: a seção deixa de ser um carrossel com modais e passa a ser um catálogo técnico impresso em papel, com cinco pranchas numeradas em rolagem vertical e um índice no topo. O formato de cada prancha vem do conteúdo e o peso segue a maturidade: AGI Engine como matéria principal (título de ponta a ponta sobre a captura, ficha técnica), Fazendinha e Cerne como matérias, Material Studio e VendaGuard como notas lado a lado. Alternativas consideradas e regras em [DESIGN_DIRECTION](DESIGN_DIRECTION.md#projetos--caderno-de-pranchas-etapa-03).

### Alterações

- Conteúdo estático: título (`h3`), categoria, descrição, imagem real com dimensões reservadas, tecnologias, link do GitHub e, na Fazendinha, “Jogar no navegador”. Nada depende de JavaScript nem de modal.
- Redação derivada do texto já existente no site; nenhuma funcionalidade, número ou data nova. VendaGuard declara o estado real: base visual pronta, telas de monitoramento ainda não implementadas (coerente com o README do repositório).
- Datas fixas de “atividade no GitHub” removidas.
- Auditoria: A02, A04, A05, A07, A08 (headings) e A09 resolvidos; A06 resolvido para os projetos. Detalhes em [AUDIT](AUDIT.md#prioridades).
- `app.js` caiu de 9,8 KB para 1,7 KB.

### Métricas (local, mesmo método da Etapa 02, mediana de 3)

| Perfil | CLS antes | CLS depois | LCP antes | LCP depois | Performance |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 0,018043 | 0,018383 | 973 ms | 965 ms | 100 → 100 |
| Desktop | 0,024089 | 0,009747 | 423 ms | 413 ms | 100 → 100 |

A11y, Best Practices e SEO 100 nos dois, antes e depois. `label-content-name-mismatch` e `unsized-images` passaram a ser aprovadas. Transferência inicial: 329 KB → 267 KB no mobile (imagens dos projetos em `loading="lazy"`) e 329 KB → 340 KB no desktop. Método e arquivos: [evidence/etapa-03](evidence/etapa-03/README.md).

### Validação

Cinco tamanhos (1920×1080, 1440×900, 768×1024, 390×844, 320×568) capturados e inspecionados, além de 1280, 1100, 1010, 700, 640, 500 e 360 px de largura para os pontos de quebra: sem overflow horizontal, sem cortes, console limpo. Por script (`browser-checks.json`): 13 links da seção alcançáveis por teclado com foco visível, âncoras do índice, alvos de toque ≥ 44 px até 768 px, reduced motion (nenhuma animação ou transição), conteúdo completo sem JS (5 títulos, 5 descrições, 5 imagens, 6 links), links externos respondendo 200, menu móvel e cópia de e-mail funcionando, e topo + hero idênticos pixel a pixel ao commit aprovado nos cinco tamanhos.

### Refinamento do VendaGuard (autorizado após a revisão)

- A imagem principal da prancha 05 passou a ser uma captura real da galeria de componentes do repositório `Caayu/venda-guard` (`docs/quality/evidence/v0.3.0/componentes-acoes-1440.jpg`, commit `3e8429d`, 992×364 px). A marca ficou como cabeçalho da folha, acima da captura.
- `assets/vendaguard-componentes.jpg`: arquivo original, byte a byte (32 KB), aberto pelo link “Abrir captura completa do VendaGuard”. `assets/vendaguard-acoes.webp`: recorte da metade esquerda (variantes e estados dos botões), 496×364 px, WebP q 0,9, 11,7 KB, com `width`/`height`, `loading="lazy"` e texto alternativo.
- O recorte existe porque a coluna tem ~460 px: a captura inteira ficaria a 46 % e ilegível; o detalhe fica a 93 % no desktop e 79 % em 390 px.
- A legenda declara que os rótulos dos botões são exemplos do design system, não funções em operação; o texto “Estado atual” foi mantido.
- Demais pranchas inalteradas (altura da linha 04/05 em 1440 px: 924 px). Métricas após o refinamento, mediana de 3: mobile CLS 0,018383, LCP 977 ms; desktop CLS 0,009747, LCP 426 ms; Performance, A11y, Best Practices e SEO 100. Verificações refeitas nos cinco tamanhos: 14 links por teclado, alvos de toque, sem JS (6 imagens), sem overflow, hero idêntico. Evidências em [evidence/etapa-03/refino-vendaguard](evidence/etapa-03/refino-vendaguard).

### Limites

- Medição de laboratório local, não produção nem campo.
- Capturas têm 950 px (480 px no jogo); no celular a interface do Cerne e do Material Studio fica pequena. A legenda oferece “Abrir captura em tamanho real”, que abre o arquivo da imagem.
- A captura do VendaGuard tem 992 px de origem e o site mostra um recorte de 496 px; em telas de alta densidade fica levemente suave. É uma cópia estática de 2026-12-02: se a galeria mudar, a imagem precisa ser atualizada à mão.
- A captura do jogo só fica em escala inteira (2×) a partir de ~1440 px; em outras larguras a ampliação é fracionada.
- Container queries, subgrid, `:has()` e `text-wrap` exigem navegadores de 2023 em diante; sem eles o conteúdo continua legível, com títulos menores.
- `assets/vale-verde.webp` (capa do antigo carrossel) ficou sem uso e não foi removido.
- Sem leitor de tela, Safari/Firefox ou aparelho físico. Menu móvel sem JS (A11) continua pendente.

### Próxima ação permitida

Revisão do proprietário. A Etapa 04 só começa com autorização explícita.

## Etapa 02 — concluída

**Atualização factual de 2026-12-08, complemento da Etapa 11:** disponibilidade e cargos desejados confirmados; texto PT/EN e metadados corrigidos para mais de sete anos de trajetória desde abril de 2019. Sem somar períodos como emprego contínuo. Composição do hero preservada. Referências abaixo descrevem a entrega histórica.

- Escopo: hero e posicionamento profissional. Sem merge, publicação, mudança em projetos, experiência, carrossel ou renderizador.
- Data: 2026-12-07. Base: `e58bb74cc8db7b94709133726900dbf9d8a83c78`. Branch: `feat/portfolio-v2` (push apenas dessa referência).
- Commit da etapa: o commit que contém este estado (`git log -1 --format=%H` na branch).
- Arquivos do site alterados: `index.html` (hero, meta description, cache-bust do CSS) e `style.css` (fallbacks métricos, hero). `app.js`, `malha.js` e assets intactos.

### Alterações

- Redação: cargo isolado (“Engenheiro de software sênior”), assinatura “Da interface ao hardware.” e resumo em dois parágrafos — trabalho profissional (web, sistemas financeiros, arquitetura, APIs, integrações bancárias, Pix, multi-tenant, segurança) separado do independente (gráficos, engines, jogos, alto desempenho em C++/Rust). Nenhuma experiência de jogos é apresentada como profissional.
- Hierarquia: nome → cargo → assinatura (mono, régua magenta) → resumo em coluna com fio lateral → ações. Ritmo vertical e respiros ajustados; medida do texto ampliada no desktop.
- Ações: Ver projetos (primária), GitHub (secundária), Contato (terciária, link sublinhado) a partir de 901 px; abaixo disso o Contato do topo, sempre visível, evita duplicação.
- Estabilidade: faces `@font-face` de fallback com `size-adjust` medido (Arial Bold Italic 61% para Barlow; Arial 107,8%/Arial Bold 100% para Space Grotesk; Courier New para Plex Mono) e trilhas `minmax(0, 1fr)` no hero, que impedem o nome não quebrável de alargar a coluna com a fonte fallback. Preload de `poster.ttf` testado e descartado (ver métricas). Fontes, paleta e toro inalterados.

### Métricas (local, mesmo método antes/depois, mediana de 3)

| Perfil | CLS antes | CLS depois | LCP antes | LCP depois | Performance |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 0,148626 | 0,018043 | 973 ms | 974 ms | 94 → 100 |
| Desktop | 0,106315 | 0,023646 | 410 ms | 419 ms | 97 → 100 |

A11y, Best Practices e SEO 100 nos dois. Variante com preload: CLS 0,012/0,015, mas LCP mobile 1.231 ms; descartada. Detalhes e método: [evidence/etapa-02](evidence/etapa-02/README.md). Os números de produção só serão confirmados após publicação autorizada.

### Validação

Cinco tamanhos inspecionados: sem overflow horizontal, sem cortes, ações visíveis na primeira dobra exceto em 320×568 (CTA começa na borda inferior; Contato do topo visível). Teclado (ordem de foco, canvas com setas/Home, Retícula/Malha), reduced motion, fallback sem JS e console sem erros verificados por script (`browser-checks.json`).

### Limites

Medição de laboratório local com latência sintética, não produção nem campo. Fallback ajustado só onde Arial/Courier New existem (Windows/macOS); Android cai em `sans-serif` sem ajuste, mas o `minmax(0, 1fr)` evita o alargamento da coluna. Restam deslocamentos pequenos por reflow do resumo quando a Space Grotesk chega. `label-content-name-mismatch` e `unsized-images` continuam (fora do escopo). Sem leitor de tela, Safari/Firefox ou aparelho físico.

### Encerramento

Aprovada pelo proprietário em 2026-12-07 no commit `0323c85`; a assinatura “Da interface ao hardware.” também foi aprovada.

## Etapa 01 — concluída

- Escopo: auditoria e fundação, sem mudanças no site, merge ou publicação.
- Data: 2026-12-07 (America/Sao_Paulo).
- Repositório: https://github.com/Caayu/portfolio
- Checkout: `github-pages`; o checkout vizinho `portfolio` não será modificado.
- Estado inicial: árvore limpa, branch `main` em `4bb04544e8055a5908a89112160f041d100664b9`.
- Branch de trabalho: `feat/portfolio-v2`.
- Commit inicial da etapa: `367c3d54e41801bb7596b2d45ee7b5b32195671c` (`docs: registra fundacao da etapa 01 do portfolio v2`).
- Commit de encerramento: o commit de documentação que contém este estado; consultar `git log -1` na branch para obter o SHA completo.
- Entrega remota: `origin/feat/portfolio-v2`; push limitado a essa referência, sem merge.
- Próximas etapas dependem de autorização explícita do proprietário.

## Entregas

- [AUDIT.md](AUDIT.md): inventário, prioridades P0–P3, auditoria visual e limites dos testes.
- [ROADMAP.md](ROADMAP.md): 14 etapas independentes, sem execução automática.
- [DESIGN_DIRECTION.md](DESIGN_DIRECTION.md): identidade existente e princípios de evolução.
- [CONTENT_PENDING.md](CONTENT_PENDING.md): informações a confirmar, sem preencher fatos profissionais.
- [PERFORMANCE_BASELINE.md](PERFORMANCE_BASELINE.md): métricas reais e método.
- `evidence/`: cinco capturas de viewport, cinco de página completa, resultados do navegador, relatórios Lighthouse mobile/desktop, configuração de publicação e scripts de reprodução.

## Resultado e limites

Página funcional nos cinco tamanhos, sem overflow global ou erro JS nos caminhos exercitados. Nenhum P0 encontrado. Prioridades: evidência de senioridade, descoberta dos projetos, CLS e correspondência de nomes acessíveis. Performance mobile/desktop 94/95; A11y, Best Practices e SEO 100/100, com ressalvas descritas na baseline.

Não houve alteração de HTML, CSS, JS, assets, configuração de publicação ou `main`. A publicação segue `main:/`. Ferramentas de auditoria foram instaladas em `.audit-tools`, fora dos dois checkouts Git; o checkout `portfolio` permaneceu intocado. A conexão de rede inicial do sandbox falhou; a execução com acesso de rede autorizado permitiu screenshots, Lighthouse e consultas remotas. Não há bloqueio técnico restante para encerrar a auditoria.

Conteúdo profissional ausente continua pendente para as etapas futuras. Validação com leitores de tela, navegadores adicionais, alto zoom e aparelhos físicos não foi realizada; não é uma declaração de conformidade completa.

## Próxima ação permitida

Encerrar a Etapa 01. A Etapa 02 só começa mediante autorização: validar posicionamento/atualidade do texto e trabalhar a hierarquia do hero, mantendo paleta, fontes e toro. Sem reexpor projetos, criar casos ou publicar nesta etapa seguinte sem escopo correspondente.
