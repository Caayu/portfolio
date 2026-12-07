# Auditoria técnica e visual — Etapa 01

Data: 2026-12-07. Fonte auditada: `4bb04544e8055a5908a89112160f041d100664b9`.
Página: https://caayu.github.io/portfolio/ . Os bytes publicados de `index.html`, `style.css`, `app.js` e `malha.js` coincidiram com o checkout por SHA-256; ver [evidência](evidence/browser-audit.json).

## Diagnóstico

Site estático pequeno, funcional e com identidade própria. O maior limite para comunicar senioridade é a pouca profundidade das evidências profissionais e dos projetos. Há problemas concretos de estabilidade visual e semântica acessível, mas não há evidência que justifique framework, reescrita ou otimização do renderizador nesta etapa.

## Inventário e arquitetura

| Área | Estado encontrado |
| --- | --- |
| `index.html` | 15.173 bytes; seções semânticas, hero, experiência, tecnologias, contato, sprites SVG e dialog nativo. |
| `style.css` | 18.597 bytes; tokens de cor/tipo, componentes e breakpoints em 1000/760/650 px; sem pipeline CSS. |
| `app.js` | 9.789 bytes; catálogo de cinco projetos, templates HTML, modal, carrossel, menu e clipboard no mesmo arquivo. |
| `malha.js` | 11.802 bytes; IIFE independente, projeção 3D procedural em Canvas 2D, 96 seções × 18 lados; retícula por processamento de pixels. |
| `assets/` | 649.504 bytes em disco, incluindo imagens, três TTF e três licenças OFL. Nome real em minúsculas; atenção à sensibilidade de caminhos no hosting. |
| Publicação | GitHub Pages, modo `legacy`, origem `main:/`, HTTPS obrigatório, `.nojekyll`; workflow gerenciado `pages-build-deployment`. |
| Ferramentas | Sem package.json, build, CI próprio ou testes versionados na base. Isso é proporcional ao site atual; falta instrução de manutenção. |

Há outro checkout, `../portfolio`, sem remoto, com `dist/` e `.openai/hosting.json` apontando para esse diretório. Ele foi apenas inspecionado. A fonte de trabalho desta etapa é `github-pages`, com remoto `https://github.com/Caayu/portfolio.git`; não sincronizar os dois implicitamente.

## Prioridades

P0: indisponibilidade, perda de dados ou bloqueio geral. P1: prejuízo significativo à avaliação profissional ou barreira de acesso. P2: manutenção, descoberta e qualidade incremental. P3: refinamento condicionado a evidência. Não são tarefas autorizadas para implementação nesta etapa.

| ID | Prioridade | Problema e evidência | Encaminhamento futuro |
| --- | --- | --- | --- |
| A01 | P1 | Experiência descreve áreas de atuação, sem cargos, empresas, períodos, responsabilidades concretas ou resultados verificáveis (`index.html:254`). Senioridade é declarada, pouco demonstrada. | **Tratado parcialmente na Etapa 04:** 10 empresas, períodos e responsabilidades fornecidos; quatro destaques por problemas de engenharia e histórico compacto, com headings e datas semânticas. Projetos independentes removidos desta seção. A seleção não é um histórico completo: na complementação 04.1, os trabalhos de 2026 informados foram incluídos (12 registros, cinco destaques), com cargos confirmados e tecnologias por domínio; responsabilidades/tecnologias da Nkey complementadas com Python, RAG, prospecção de leads, chatbots e WhatsApp; possíveis experiências anteriores a abril de 2019 continuam pendentes; não encerrar A01 integralmente. Evidências em [etapa-04](evidence/etapa-04/README.md). |
| A02 | P1 | Projetos ficam em carrossel e os detalhes em modal, sem URL própria. Desktop revela inicialmente 3/5, tablet 2/5 e mobile aproximadamente um card; comparação exige deslocamento. | Exposição comparável na etapa 03; estudos de caso nas etapas 05–08. **Resolvido na Etapa 03** para a landing: cinco projetos em rolagem vertical, com índice; URLs próprias seguem para 05–08. |
| A03 | P1 | CLS mobile 0,1486 e desktop 0,1392. Lighthouse atribui o maior deslocamento mobile à troca de `poster.ttf` e ao movimento da figura; `font-display: swap` usa fallback com métricas diferentes. | Investigar reserva de espaço e métricas de fallback sem trocar tipografia. Não atribuir o CLS inteiro às imagens. **Mitigado na Etapa 02** (local: 0,018/0,024); ver [STATUS](STATUS.md). |
| A04 | P1 | Auditoria `label-content-name-mismatch` falha nos cinco botões `.project-open`: `aria-label` inclui o título, mas omite o tipo visível dentro do botão. Impacta correspondência para controle por voz. A nota agregada A11y 100 não elimina o achado. | Rever nome acessível preservando texto visível; validar com voz/leitor na etapa 13. **Resolvido na Etapa 03**: os botões foram removidos; os links usam o texto visível como nome (auditoria `label-content-name-mismatch` aprovada). Validação com voz/leitor continua na 13. |
| A05 | P2 | Dados, marcação e comportamento estão juntos em `app.js:1–119`; catálogo repetido no `noscript`. Acoplamento aumenta o custo de estudos de caso e i18n. | Separação mínima por responsabilidade quando houver necessidade; manter vanilla JS. **Resolvido na Etapa 03**: o catálogo virou HTML estático; `app.js` (1,7 KB) ficou só com menu e cópia de e-mail. |
| A06 | P2 | Projetos dependem de JS para descrição e apresentação completa. `noscript` preserva cinco links, mas sem descrições; menu mobile fica oculto sem JS. Seções continuam acessíveis por rolagem. | Melhorar conteúdo estático e navegação progressiva na evolução pertinente. **Projetos resolvidos na Etapa 03** (títulos, descrições, imagens e links sem JS). O menu mobile sem JS continua pendente (A11). |
| A07 | P2 | Datas `updated` são literais exibidos como “Atividade no GitHub”, sem mecanismo de atualização ou proveniência no site. Não foram verificadas nos outros repositórios. | Definir semântica e fonte das datas; evitar aparência de dado automaticamente atualizado. **Resolvido na Etapa 03**: datas fixas removidas; nenhuma data é exibida. |
| A08 | P2 | Cards não têm headings próprios (títulos em `span`); casos não têm metadados/URLs individuais. SEO da landing é bom, mas conteúdo profundo não é compartilhável diretamente. | Hierarquia de headings e URLs estáveis nas etapas dos projetos. **Headings resolvidos na Etapa 03** (`h2` da seção, um `h3` por projeto, âncoras `#agi-engine` … `#vendaguard`); páginas próprias seguem para 05–08. |
| A09 | P2 | Imagens de cards não declaram dimensões; Cerne usa largura 84%, altura automática e rotação, sendo sinalizado por `unsized-images`. Recorte estilizado reduz leitura da interface. | Reservar geometria e oferecer evidência legível do projeto, mantendo tratamento editorial. **Resolvido na Etapa 03**: todas as imagens com `width`/`height`; captura do Cerne inteira, sem rotação, em tamanho nativo no desktop e com link para o arquivo original (auditoria `unsized-images` aprovada). |
| A10 | P2 | Fontes transferem ~178 KiB somadas no mobile; TTF totaliza 385.972 bytes em disco. Sem preload; descoberta depende do CSS. Cache apontado pelo Lighthouse, condicionado ao hosting. | Medir WOFF2 e fallback antes de adotar; não pré-carregar todos os arquivos indiscriminadamente. |
| A11 | P2 | A navegação mobile sem JS é limitada e o comportamento com leitor de tela, alto zoom e dispositivos reais ainda não foi validado. | Completar validação assistiva; não declarar conformidade WCAG com base na nota. |
| A12 | P2 | Ausência inicial de documentação de publicação/fonte; dois checkouts tornam a origem da verdade ambígua. | Fundação documentada nesta etapa; definir fluxo antes de mudanças posteriores. |
| A13 | P3 | Canvas interno fixo 620×430 é escalado via CSS, sem adaptação ao DPR. Pode perder nitidez em telas densas; não houve erro funcional observado. | Avaliar na etapa 09, medindo custo e legibilidade. |
| A14 | P3 | Renderizador ordena faces e processa área de 360×360 pixels em cada interação. Custo em aparelhos modestos não foi medido. | Medir arraste antes de otimizar; manter desenho sob demanda. |

Nenhum P0 identificado nos caminhos exercitados. `innerHTML` recebe dados locais fixos; não há evidência de entrada externa ou XSS atual. Se o conteúdo passar a vir de fonte externa, rever esse contrato. Não transformar esse risco condicional em bloqueio agora.

## Auditoria visual

Capturas reais em Chrome headless 158.0.8127.108, Playwright 1.65.2, DPR 1. Os tamanhos indicam viewport em pixels CSS; mobile com toque/emulação, sem aparelho físico. Arquivos `-full` incluem a página inteira após rolagem para carregar imagens lazy.

| Viewport | Captura | Página completa | Avaliação |
| --- | --- | --- | --- |
| 1920 × 1080 | [PNG](evidence/1920x1080.png) | [PNG](evidence/1920x1080-full.png) | Hero amplo e equilibrado, grid limitado a 85rem, contraste forte. Nome e toro dominam; só o início das capas aparece na primeira dobra. |
| 1440 × 900 | [PNG](evidence/1440x900.png) | [PNG](evidence/1440x900-full.png) | Composição em duas colunas preservada; título de projetos aparece na dobra, capas ficam abaixo. |
| 768 × 1024 | [PNG](evidence/768x1024.png) | [PNG](evidence/768x1024-full.png) | Navegação desktop ainda cabe; hero compacto em duas colunas, dois projetos visíveis. Textos e legenda ficam mais densos. |
| 390 × 844 | [PNG](evidence/390x844.png) | [PNG](evidence/390x844-full.png) | Coluna única legível; hero ocupa quase a tela inteira. Título de projetos em duas linhas; card seguinte parcial comunica arraste, sem mostrar o conjunto. |
| 320 × 568 | [PNG](evidence/320x568.png) | [PNG](evidence/320x568-full.png) | Nome e CTAs cabem; visualizador cruza a primeira dobra e projetos exigem rolagem adicional. Cabeçalho e controles ficam próximos. |

Não houve overflow horizontal global nos cinco tamanhos; a rolagem horizontal dentro do carrossel é intencional. Tipografia display é expressiva e adequada a títulos, enquanto Space Grotesk sustenta leitura e IBM Plex Mono distingue metadados. Ritmo entre papel, preto e lima ajuda a orientação. Não se observou falha generalizada de contraste; Lighthouse aprovou a auditoria automática de contraste. Tokens novos e estados futuros ainda precisarão de validação própria.

As capas têm linguagem consistente, mas evidência desigual: engine e jogo mostram resultado visual; Cerne é uma interface inclinada e parcialmente recortada; VendaGuard é marca. Não presumir maturidade equivalente. A seção de experiência parece uma lista de competências, e a de tecnologias enumera ferramentas sem ligar decisões a resultados. Contato é direto e bem destacado.

## Verificações realizadas

- Cinco viewports: sem `pageerror` ou requisições falhas; imagens carregadas e canvas visível.
- Modal AGI: abre, fecha por Escape e devolve foco ao botão nos cinco tamanhos.
- Carrossel: botão seguinte move o trilho nos cinco tamanhos.
- Visualizador: troca para Malha atualiza `aria-pressed`; setas e Home enviados sem erro. Não houve comparação visual automatizada de cada rotação.
- Menu: abertura, `aria-expanded` e fechamento por Escape em 390 e 320 px.
- Sem JS em 390 px: imagem fallback e cinco links de projetos disponíveis; nav principal oculta.
- Lighthouse: relatórios completos, achados e limites em [PERFORMANCE_BASELINE.md](PERFORMANCE_BASELINE.md).

Não foram validados todos os modais, clipboard do sistema, leitores de tela, zoom 200–400%, Safari/Firefox, todas as URLs externas ou desempenho sustentado de arraste. Os outros projetos não foram auditados. As descrições atuais são conteúdo existente, não comprovação independente de currículo.

## Pontos positivos a preservar

Identidade reconhecível; CSS com tokens; ausência de dependências de runtime; scripts deferidos; fontes locais licenciadas; metadados canonical/Open Graph/Twitter; `lang=pt-BR`; skip link; foco visível; reduced motion; dialog nativo; feedback de estado; fallback sem JS; canvas com teclado e instruções. O toro desenha sob demanda via requestAnimationFrame, sem loop contínuo ocioso.

## Verificação delimitada — Etapa 04 (2026-12-07)

Somente a nova experiência e regressões das áreas preservadas foram verificadas; auditorias anteriores não foram repetidas. Cinco viewports, console, overflow, teclado, menu para a âncora, controles do toro, conteúdo sem JS, reduced motion e capturas inspecionadas. Lighthouse local comparável (3 execuções/perfil/estado): quatro categorias 100 em todas as execuções; contraste aprovado. Detalhes, medições e limites em [evidence/etapa-04](evidence/etapa-04/README.md). A11 continua pendente; esta entrega não representa conformidade assistiva completa.

## Complementação delimitada — Etapa 04.1 (2026-12-07)

Conteúdo confirmado pelo proprietário aplicado em experiência e tecnologias. Cadmus 2026 tem destaque em eventos/dados; Nkey recebeu complemento posterior com Python, RAG, prospecção de leads, chatbots e integrações WhatsApp, mantendo cargo, período e remoto. Cadmus 2019–2020 e sobreposição de 2026 preservados. Avisos internos removidos da interface, mantendo “seleção”. Nenhuma nova auditoria geral; regressões verificadas nos mesmos cinco viewports e Lighthouse pelo método anterior. Evidências em [refino-conteudo](evidence/etapa-04/refino-conteudo/README.md). A01 continua parcialmente tratado devido às pendências de conteúdo; A11 e limites assistivos anteriores permanecem.
