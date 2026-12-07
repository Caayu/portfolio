# Conteúdo pendente — confirmação do proprietário

Nada nesta lista foi inferido como fato profissional novo. Texto atual é referência editorial a confirmar. Até a Etapa 04.1, não foram auditados outros repositórios; a Etapa 05 inspecionou a AGI Engine somente em leitura, sem modificá-la.

| Etapa | Material necessário | Situação e cuidado |
| --- | --- | --- |
| 02 | Posicionamento confirmado no briefing da Etapa 02: sênior, 8+ anos web, sistemas financeiros, integrações bancárias/Pix, multi-tenant, APIs, segurança; C++/Rust, gráficos, engines e jogos como trabalho independente. | Redação aplicada no hero. Assinatura “Da interface ao hardware.” aprovada pelo proprietário (2026-12-07). **Ainda pendente:** confirmar se “Disponível para oportunidades” segue atual e que tipo de oportunidade buscar. |
| 04 / 04.1 | 12 experiências conhecidas, de abril de 2019 a novembro de 2026, incluindo Nkey e dois vínculos distintos com a Cadmus. Cargos de Fidúcia, Caixa e RD confirmados na Etapa 04.1. | Aplicados cinco destaques e sete registros compactos. **Pendente:** confirmar existência e dados de possíveis experiências anteriores a abril de 2019. Não declarar histórico completo nem inferir justificativas para sobreposição de períodos. Validação de conteúdo ainda parcial. |
| 05 — AGI Engine | Estudo fundamentado em `main@76d22e1`, entrega documentada v0.6.7D, CMake 0.6.6. Arquitetura, rendering, física, observabilidade, três ADRs e capturas reais com proveniência. | Implementado em `projects/agi-engine/`. Benchmarks v0.4 e relatório PERF-01 v0.6.4 identificados como históricos. Pendente no projeto: playtest D; gravidade lateral reprovada/congelada; nova baseline no commit atual. Não impede a conclusão da publicação técnica sobre o recorte existente. |
| 06 — Vale Verde | Escopo real dos sistemas, arquitetura Rust/WASM, salvamento, compatibilidade, dificuldades, capturas e demo aprovada. | Link de jogo existe; funcionamento completo e sistemas não auditados nesta etapa. |
| 07 — Cerne | Público, fluxo dos laboratórios, modelo didático versus execução real, serviço local/GDB, requisitos e limitações. | Distinguir ensino/simulação de medição nativa. |
| 08 — Material Studio | Estado do protótipo, arquitetura Rust/Tauri/React/Three.js, geração/exportação real, formatos e evidências. | Não apresentar protótipo como produto final. |
| 08 — VendaGuard | Limite do trabalho atual, papel autoral, componentes existentes, telas, objetivos e maturidade. | Texto atual descreve identidade e design system; não alegar monitoramento implementado ou uso em produção. A landing usa uma captura real da galeria de componentes (v0.3.0). |
| 09 | Explicação autoral do toro, intenção estética e limites conhecidos. | Implementação Canvas 2D está disponível para futura documentação; não é WebGL. |
| 10 | Traduções aprovadas, nomenclatura profissional PT/EN e preferência de idioma. | Site atual somente PT-BR. |
| 11 | Currículos PT/EN aprovados, links profissionais desejados e confirmação de e-mail. | Não há currículo/LinkedIn no site; e-mail existente não foi testado com envio. |
| 12 | Artigos reais, datas, código/figuras autorizados e temas que o autor quer sustentar. | Journal não existe; não gerar histórico fictício. |

Para cada caso, reunir: problema → papel/autoria → restrições → decisões e alternativas → implementação existente → resultado verificável → limites e próximos passos. Métricas devem vir acompanhadas de cenário, ambiente e método; falta de número não autoriza inventá-lo.

As datas fixas de atividade foram removidas na Etapa 03; se voltarem, precisam de fonte e política de atualização. Dados sensíveis de empregadores/clientes exigem conteúdo liberado pelo proprietário; não pesquisar nem publicar detalhes privados como preenchimento automático.

Pendências não bloqueiam a conclusão da auditoria. Na Etapa 02, bastará primeiro validar o posicionamento e a atualidade das declarações já presentes; coleta de experiência e estudos completos pertence às etapas correspondentes.

## Etapa 04.1 — pendências após a complementação

- Nkey: cargo Desenvolvedor Full-Stack, abril a novembro de 2026, remoto confirmados. Complementação confirmada pelo proprietário: Python, RAG, prospecção de leads, chatbots e integrações com WhatsApp. Conteúdo aplicado; pendência de responsabilidades/tecnologias encerrada, sem inferir frameworks ou resultados.
- Confirmar se existem experiências anteriores a abril de 2019 e fornecer empresas, cargos, datas e responsabilidades publicáveis. A seleção não é apresentada como histórico completo.
- Cadmus 2026 (maio–agosto, remoto) e Cadmus 2019–2020 são registros distintos. Sobreposição com Nkey preservada sem explicação inferida.
- Fidúcia: cargo exato confirmado e conteúdo complementado (multi-subcontas, permissões granulares, Clean Architecture, LGPD, BACEN, jobs e Flutter/REST). Caixa, RD, act digital e Accenture complementadas conforme briefing de 2026-12-07.
- Não foram fornecidas métricas, resultados quantitativos ou níveis de liderança. Nenhum foi criado. Revisão editorial do proprietário continua pendente; Etapa 04 não integralmente validada.

## Etapa 05 — limites editoriais preservados

- Não foi confirmada uma atribuição exclusivamente humana de decisões ou implementação. A página declara desenvolvimento independente assistido por IA e preserva os créditos dos assets de terceiros.
- README, CMake e documentos de entregas têm numerações distintas; o commit é a autoridade para o recorte. A redação não cria uma release/tag oficial.
- Não há medição da engine executada nesta sessão. O relatório PERF-01 referencia brutos em caminhos locais que não foram auditados; os números são atribuídos ao relatório versionado. Baseline v0.4 tem CSV e protocolo públicos. Não transformar kernels isolados em FPS de um jogo completo.
- Capturas v0.5.3 e v0.6.6 estão rotuladas. A bancada capturada via `--pose` inicia pausada. Nenhuma imagem gerada ou de branch diferente foi apresentada como demonstração atual.
- Resultados novos exigem hardware, versão, workload, configuração e método. 8,33 ms é somente o orçamento aritmético de 120 FPS; não foi declarado como meta atingida.
- Pendências da Etapa 04.1 continuam exatamente como acima. Etapa 06 não iniciada; publicação depende de autorização futura.
