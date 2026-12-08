# VendaGuard — fontes, decisões e limites

Consulta dirigida em 2026-12-07 (America/Sao_Paulo), somente leitura via GitHub. O repositório analisado não foi alterado e nenhuma suíte/build/serviço dele foi executado. Não houve instalação de dependências ou uso de credenciais de negócio. Desenvolvimento independente assistido por ferramentas de IA, sem contribuição exclusivamente humana presumida.

## Referência e precedência documental

[main@4cc8bb28ed4bb84ffbb38eee613f68bdab90d191](https://github.com/Caayu/venda-guard/tree/4cc8bb28ed4bb84ffbb38eee613f68bdab90d191) confirmado pela API de branches. O [encerramento em IMPLEMENTATION_STATUS.md](https://github.com/Caayu/venda-guard/blob/4cc8bb28ed4bb84ffbb38eee613f68bdab90d191/IMPLEMENTATION_STATUS.md) é a autoridade para v0.3.1, apesar de README e cabeçalho histórico de arquitetura ainda citarem v0.3.0. A baseline inicial permanece como registro do momento anterior à divisão por rotas. O próprio STATUS preserva FAIL/BLOCKED anteriores e os resolve na seção de encerramento.

Lidos AGENTS.md, ROADMAP.md, DESIGN.md, docs/architecture/ARCHITECTURE.md, docs/quality/baselines/v0.3.1.md e docs/quality/evidence/v0.3.1/README.md. Sem auditoria completa ou antecipação de funcionalidades.

## Matriz de afirmações

Todos os caminhos abaixo pertencem ao SHA fixado.

| Capítulo | Fontes | Evidência e fronteira |
| --- | --- | --- |
| 01 — fundação | IMPLEMENTATION_STATUS.md, ROADMAP.md | Etapas 01 a 03 entregues; identidade e DS encerrados em v0.3.1. Monitoramento, scanner, filas, checkout, autenticação, dashboard e notificações são futuros. |
| 02 — arquitetura | docs/architecture/ARCHITECTURE.md; apps/worker/src/main.ts; apps/web/src/env/schema.ts; packages/config/src/index.ts | pnpm workspaces; Next.js/React/TS na web, worker Node separado e timer ocioso; schemas/parseEnv compartilhados com Zod. Infra PostgreSQL/Redis configurada e testada via script, não consumida pela lógica de negócio. Sem orquestrador adicional. |
| 03 — design | DESIGN.md; componentes ui e monitoring; evidências v0.3.1/depois; docs/quality/evidence/v0.3.1/README.md | Fluxo protegido, 46 primitivas/37 tokens/24 redefinições no inverso; Funnel Display/Funnel Sans/Red Hat Mono locais. Forma+cor+texto, marca distinta das cores de estado. Galeria e composições com dados fictícios. |
| 04 — desempenho | AGENTS.md; eslint.config.mjs; scripts/measure-baseline.ts; baseline v0.3.1.md; encerramento no STATUS; layout.tsx da galeria | Server-first bloqueado por lint; quatro Client Components próprios; sem use client em páginas/layouts; contagem e bytes medidos. Galeria longa → visão geral + seis rotas. noindex/nofollow intencional herdado do layout. |
| 05 — qualidade | IMPLEMENTATION_STATUS.md; .github/workflows/ci.yml; tests/e2e/design-system.spec.ts; execução 46815410342 e logs dos jobs | Gate completo, Vitest, Playwright em build de produção, axe e testes responsivos. Resultados históricos; não reexecutados nesta sessão. |
| 06 — decisões | arquitetura, AGENTS, DESIGN, STATUS, ROADMAP | Server-first com medição; web/worker/config e pnpm simples; gate quantitativo mais revisão visual. Trade-offs descritos a partir da documentação e do código, sem alternativas supostamente consideradas. |

## Desempenho histórico e metodologia

Medições do VendaGuard, não do portfólio. Windows 11 Pro, Ryzen 7 5800X, 31,9 GB, Node 24.12.0, pnpm 10.28.2; Next 16.4.6, React 19.3.1; Lighthouse 13.6.0 / Chrome 158 headless. Build de produção, três execuções por rota, protocolo da baseline: mobile 412×823 @1,75, RTT 150 ms, 1638,4 kbps, CPU 4×. O script chama CLI com perfil padrão. Dados de laboratório, não INP ou métricas de campo.

Galeria longa inicial da própria v0.3.1: LCP mediano 1248 ms, TBT 146 ms, CLS 0, P98. Era uma página com 2765 elementos, 77 KB HTML comprimido, 43 KB RSC. Não é comparação simples v0.3.0 versus v0.3.1. A rodada contaminada por trabalho paralelo foi descartada pelo projeto; o estudo usa a rodada limpa documentada e o encerramento posterior.

| Rota design-system | LCPs (ms) | LCP mediano | TBTs (ms) | TBT mediano | CLS |
| --- | --- | --- | --- | --- | --- |
| raiz | 914 / 924 / 926 | 924 | 48 / 39 / 41 | 41 | 0 |
| identidade | 906 / 930 / 933 | 930 | 40 / 39 / 39 | 39 | 0 |
| fundamentos | 935 / 940 / 936 | 936 | 54 / 20 / 41 | 41 | 0 |
| componentes | 936 / 906 / 937 | 936 | 23 / 22 / 23 | 23 | 0 |
| monitoramento | 906 / 906 / 906 | 906 | 45 / 47 / 43 | 45 | 0 |
| composicao | 931 / 931 / 1387 | 931 | 23 / 23 / 23 | 23 | 0 |
| textos-longos | 768 / 768 / 772 | 768 | 40 / 39 / 39 | 39 | 0 |

Encerramento: P/A/BP100 nas sete rotas; SEO63 pelo noindex intencional. Gate usa mediana, não melhor execução: o outlier 1387 ms da composição é preservado. Gráfico HTML/CSS usa zero, escala comum 0–1248 ms e valores textuais; tabela permite leitura sem percepção de barras.

## Testes históricos e confirmação no GitHub

[CI 46815410342](https://github.com/Caayu/venda-guard/actions/runs/46815410342), commit 52de353. Consulta nesta etapa confirmou os três jobs success: qualidade, engines e infraestrutura. Logs de qualidade confirmam 248 E2E passed, 1 skipped; 210 Vitest passed no Linux e cobertura de linhas 97,84%. Logs de engines confirmam 80 passed; os projetos e o encerramento discriminam Firefox 40/40 e WebKit 40/40. Excertos filtrados em [repository-state.json](repository-state.json).

O skip E2E restringe a preferência de 44 px ao projeto mobile; no desktop exige 24 px. O gate local Windows documenta 209 unitários executados e aprovados, 1 ignorado por SIGTERM (não suportado nessa condição). Não misturar contagens de ambientes. Firefox continua sem iniciar no Windows, mas o bloqueio foi resolvido no gate da CI Linux. WebKit automatizado não é Safari em aparelho Apple. Leitor de tela real continua não testado.

Aprovação visual pelo proprietário em 02/12/2026 confirmada em DESIGN e encerramento; autoavaliação 80/100 e revisão independente 70/95 permanecem históricas e não viram uma nota de aprovação inventada. O estudo não faz uma nova avaliação do mérito visual do produto.

## Imagens autorizadas e proveniência

Originais de [docs/quality/evidence/v0.3.1/depois](https://github.com/Caayu/venda-guard/tree/4cc8bb28ed4bb84ffbb38eee613f68bdab90d191/docs/quality/evidence/v0.3.1/depois), uso solicitado pelo proprietário. Método histórico: build de produção, Chromium Playwright, escala 1, reduced motion, mesmos dados/estados. Sem baixar imagens de terceiros ou criar dashboards artificiais.

- galeria-topo-1440.jpg → assets/vendaguard/galeria-topo.webp, integral 1440×900.
- componentes-1440.jpg → componentes.webp, integral 992×4158, acessível por link; acoes-detail.webp é o recorte superior x0/y0, 992×700, para legibilidade.
- composicao-1440.jpg → composicao.webp, integral 992×1930. Dados fictícios e ausência de funcionamento real escritos na captura e na legenda.
- fundamentos-1440.jpg foi consultado como evidência de tokens e tipografia; a cópia de referência é inventariada, sem simular uma galeria nova no portfólio.
- Conversões WebP .90, recorte .92; dimensões, URLs e SHA-256 de origem/saída em [images.json](images.json). Sem alterações da home aprovada, que mantém as imagens v0.3.0.

## Entrega e limites

projects/vendaguard/index.html e vendaguard.css: seis capítulos, monorepo com fronteiras atuais/futuras, capturas v0.3.1, gráfico/tabela de medições históricas e três decisões. CTA na prancha original com GitHub preservado. Sem funcionalidade nova no projeto analisado, sem produção, publicação ou alegação de monitoramento implementado. Validação atual do portfólio em [README.md](README.md).
