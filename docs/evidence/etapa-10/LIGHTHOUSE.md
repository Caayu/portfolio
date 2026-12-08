# Lighthouse — Etapa 10

84 execuções: sete páginas × dois idiomas × dois perfis × três repetições. Todas as páginas recebem seletor e cabeçalho compartilhado; nenhuma das sete portuguesas ficou comprovadamente imune à mudança de layout. Não foram reexecutadas auditorias dos produtos nem a auditoria geral da Etapa 13.

Método reutilizado sem alteração de parâmetros: tools da Etapa 09, Chrome limpo por execução, Lighthouse mobile/desktop padrão, throttling simulado, servidor local gzip com 100 ms por resposta. Windows_NT 10.0.26300 x64; Node v24.12.0. Versões de Chrome/Lighthouse, fetchTime, configuração e auditorias completas constam em cada JSON. Nenhum outro teste de navegador desta entrega foi executado em paralelo ao Lighthouse.

Performance 99–100; mínimos nas demais categorias: acessibilidade 100, boas práticas 100, SEO 100. CLS máximo entre todas as execuções: 0,030783. Warnings: 0. Todas as 84 execuções cumprem P≥95 e CLS<0,05. Métricas de laboratório local do portfólio, não de campo nem dos produtos retratados. A coleta precede os últimos ajustes de espaços/artigo na prosa abaixo da abertura e da notação decimal em quatro fórmulas exibidas. Esses ajustes não alteraram runtime, assets ou abertura e tiveram revalidação dirigida posterior em 50 casos de viewport/JS.

Medianas de três execuções; cada célula apresenta PT / EN.

| Página | Perfil | Performance | CLS | LCP (ms) | TBT (ms) |
| --- | --- | --- | --- | --- | --- |
| home | mobile | 100 / 100 | 0,018383 / 0,005750 | 1358 / 1345 | 16 / 15 |
| home | desktop | 100 / 100 | 0,009956 / 0,008962 | 500 / 500 | 0 / 0 |
| agi-engine | mobile | 100 / 100 | 0,000000 / 0,025913 | 1495 / 1500 | 0 / 0 |
| agi-engine | desktop | 100 / 100 | 0,012525 / 0,029534 | 562 / 566 | 0 / 0 |
| vale-verde | mobile | 100 / 100 | 0,007062 / 0,025860 | 1485 / 1507 | 0 / 0 |
| vale-verde | desktop | 100 / 100 | 0,009474 / 0,024836 | 537 / 532 | 0 / 0 |
| cerne | mobile | 99 / 99 | 0,028250 / 0,029018 | 1939 / 1792 | 0 / 0 |
| cerne | desktop | 100 / 100 | 0,030336 / 0,030283 | 622 / 584 | 0 / 0 |
| material-studio | mobile | 99 / 99 | 0,006281 / 0,006240 | 2175 / 2176 | 0 / 0 |
| material-studio | desktop | 100 / 100 | 0,016994 / 0,016968 | 645 / 635 | 0 / 0 |
| vendaguard | mobile | 99 / 99 | 0,027964 / 0,016326 | 1871 / 1865 | 0 / 0 |
| vendaguard | desktop | 100 / 100 | 0,030172 / 0,011987 | 596 / 598 | 0 / 0 |
| toroidal-knot | mobile | 100 / 100 | 0,011297 / 0,011266 | 1128 / 1127 | 7 / 8 |
| toroidal-knot | desktop | 100 / 100 | 0,019021 / 0,019004 | 470 / 469 | 0 / 0 |

Dados de cada execução, inclusive variação, shifts e bytes: [resumo](lighthouse/lighthouse-compare.json). Relatórios integrais: arquivos lh-*-mobile/desktop-1/2/3.json em [lighthouse](lighthouse/). LCPs e variações ficam registrados para a Etapa 13, sem iniciar investigação geral aqui.
