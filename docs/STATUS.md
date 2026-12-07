# Status — Portfolio 2.0

## Etapa 02 — concluída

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

### Próxima ação permitida

Revisão do proprietário. A Etapa 03 só começa com autorização explícita.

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
