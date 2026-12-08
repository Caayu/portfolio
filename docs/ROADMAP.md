# Roadmap — Portfolio 2.0

Cada etapa será executada separadamente, mediante autorização explícita do proprietário. A conclusão da etapa 01 não autoriza a etapa 02. Sem migração para frameworks ou troca genérica de identidade.

| Etapa | Escopo | Critério de conclusão | Estado |
| --- | --- | --- | --- |
| 01 | Auditoria e fundação | Git preservado, branch própria, auditorias, screenshots, baseline e documentos persistidos. | Concluída |
| 02 | Hero e posicionamento profissional | Texto validado que conecta senioridade web e investigação independente; hierarquia/CTA preservados. | Concluída; cronologia (mais de sete anos de trajetória desde abril de 2019), disponibilidade e cargos confirmados no complemento da Etapa 11, sem redesenho do hero. |
| 03 | Nova exposição dos projetos, sem carrossel obrigatório | Cinco projetos descobertos e comparáveis; links claros e acesso por teclado; layout definido a partir do conteúdo. | Concluída (ver STATUS) |
| 04 | Experiência profissional | Cargos, períodos e responsabilidades confirmados; trabalho profissional separado de projetos independentes. | 12 vínculos implementados na 04/04.1. Ausência de experiência anterior a abril de 2019 confirmada pelo proprietário no complemento da Etapa 11; pendência factual encerrada. Revisão editorial integral ainda pendente. |
| 05 | Estudo de caso da AGI Engine | Problema, arquitetura, decisões, limites e evidências técnicas verificáveis; URL compartilhável. | Concluída na branch, sem publicação; fontes e validação em evidence/etapa-05 |
| 06 | Estudo de caso do Vale Verde | Sistemas de jogo, Rust/WASM, persistência e demonstração documentados a partir de evidência autorizada. | Concluída na branch, sem publicação; fontes e validação em evidence/etapa-06 |
| 07 | Estudo de caso do Cerne | Fluxo de estudo, arquitetura local, integração C++/GDB e limites reais explicados. | Concluída na branch, sem publicação; fontes e validação em evidence/etapa-07 |
| 08 | Estudos de caso do Material Studio e VendaGuard | Dois relatos com maturidade real, decisões e capturas legíveis; separar protótipo, identidade e produto implementado. | Concluída na branch, sem publicação; fontes e validação em evidence/etapa-08 |
| 09 | Refinamento e documentação do visualizador 3D | Matemática, pipeline Canvas 2D, interação e fallback documentados; nitidez e custo medidos antes de ajustes. | Concluída na branch, sem publicação; estudo interativo e evidências em evidence/etapa-09 |
| 10 | Internacionalização | PT/EN, navegação acessível e metadados coerentes; sem traduções profissionais inventadas. | Concluída tecnicamente; homes atualizadas com fatos confirmados no complemento da Etapa 11. Aprovação editorial integral das traduções permanece pendente. |
| 11 | Currículos e contato | Quatro candidatos PT/EN legíveis/reproduzíveis, contato e idioma acessíveis; aprovação editorial separada. | Complemento concluído tecnicamente: Software Engineering e Gameplay Engineering, duas páginas cada; LinkedIn/idiomas e pendências profissionais resolvidos. Aprovação editorial integral dos quatro candidatos e publicação futura pendentes; ver evidence/etapa-11/complemento. |
| 11.1 | Hero Reimagined: direção criativa, gráficos em tempo real e motion design do hero das homes | Candidato visual completo e funcional: composição nova, núcleo computacional em WebGL2 próprio, coreografia, interação, alternativas acessíveis, fallback estático e métricas reais medidas; laboratório toroidal e demais seções preservados. | Entregue e publicado em 2026-12-08 por determinação do proprietário (ver nota de publicação abaixo). Aprovação artística definitiva e polimento continuam com o proprietário. Evidências em evidence/hero-reimagined. |
| 12 | Engineering Journal | Estrutura editorial e entradas reais aprovadas; datas, autoria e navegação claras. | Aguardando autorização |
| 13 | Performance e acessibilidade | Nova medição comparável; CLS de fontes já mitigado na 02 (confirmar em produção); nomes acessíveis; teclado, leitores, zoom e dispositivos avaliados. Investigar o LCP simulado do fallback estático do hero (2,78 s no mobile, Etapa 11.1) e o LCP mobile histórico: Cerne 1.881 ms (Etapa 07), Material Studio 2.156 ms e VendaGuard 1.857 ms (Etapa 08). Sem correção dessas páginas na Etapa 09. | Aguardando autorização |
| 14 | Refinamento e validação final | Revisão de conteúdo, responsividade, links, SEO e baseline; aprovação final separada para eventual publicação. | Aguardando autorização |

**Publicação (2026-12-08):** o proprietário determinou o deploy do estado da branch no GitHub Pages. A `main` avançou por fast-forward de 4bb0454 para 85af72f e o site está em https://caayu.github.io/portfolio/. As menções "sem publicação" na tabela registram a situação de cada etapa na data de sua conclusão. As etapas 12–14 continuam aguardando autorização.

Conteúdo pendente: [CONTENT_PENDING.md](CONTENT_PENDING.md). Achados e prioridade: [AUDIT.md](AUDIT.md). Direção visual: [DESIGN_DIRECTION.md](DESIGN_DIRECTION.md). Estado operacional: [STATUS.md](STATUS.md).

Problemas de acessibilidade e estabilidade devem orientar o desenho das etapas anteriores à 13, evitando regressões; isso não autoriza antecipar a implementação de outras etapas. Sem dados novos, reduzir ou marcar conteúdo como pendente, sem criar números, clientes, cargos ou resultados.
