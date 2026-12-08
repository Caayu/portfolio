# Conteúdo pendente — confirmação do proprietário

Nada nesta lista foi inferido como fato profissional novo. Texto atual é referência editorial a confirmar. Até a Etapa 04.1, não foram auditados outros repositórios; as Etapas 05, 06 e 07 inspecionaram AGI Engine, Fazendinha e Cerne somente em leitura, sem modificá-los.

| Etapa | Material necessário | Situação e cuidado |
| --- | --- | --- |
| 02 | Posicionamento confirmado no briefing da Etapa 02: sênior, 8+ anos web, sistemas financeiros, integrações bancárias/Pix, multi-tenant, APIs, segurança; C++/Rust, gráficos, engines e jogos como trabalho independente. | Redação aplicada no hero. Assinatura “Da interface ao hardware.” aprovada pelo proprietário (2026-12-07). **Ainda pendente:** confirmar se “Disponível para oportunidades” segue atual e que tipo de oportunidade buscar. |
| 04 / 04.1 | 12 experiências conhecidas, de abril de 2019 a novembro de 2026, incluindo Nkey e dois vínculos distintos com a Cadmus. Cargos de Fidúcia, Caixa e RD confirmados na Etapa 04.1. | Aplicados cinco destaques e sete registros compactos. **Pendente:** confirmar existência e dados de possíveis experiências anteriores a abril de 2019. Não declarar histórico completo nem inferir justificativas para sobreposição de períodos. Validação de conteúdo ainda parcial. |
| 05 — AGI Engine | Estudo fundamentado em `main@76d22e1`, entrega documentada v0.6.7D, CMake 0.6.6. Arquitetura, rendering, física, observabilidade, três ADRs e capturas reais com proveniência. | Implementado em `projects/agi-engine/`. Benchmarks v0.4 e relatório PERF-01 v0.6.4 identificados como históricos. Pendente no projeto: playtest D; gravidade lateral reprovada/congelada; nova baseline no commit atual. Não impede a conclusão da publicação técnica sobre o recorte existente. |
| 06 — Vale Verde | Estudo em projects/vale-verde, com main 1e7dbc9, HD-2D 84a439e e experimento 619b008 distinguidos. | Publicação 2D confirmada por hash, capturas reais e smoke curto. Testes locais HD históricos e CI atual com falha identificados. Persistem aprovação manual da branch, regras de cultivo/economia, hardware modesto e licenciamento geral não confirmado. Ver evidence/etapa-06/VALE_VERDE_SOURCES.md. |
| 07 — Cerne | Estudo em projects/cerne, main e56db49, com validação histórica Windows ad1e865 e Apple f6eae90 separadas. Arquitetura, aprendizagem, modelos, execução real, GDB e benchmark documentados. | Implementado com fontes e capturas históricas rotuladas. Windows 11 x64 é alvo principal; outros sistemas sem manutenção atual. Mérito pedagógico, residuais editoriais, release e revalidação integrada no Mac permanecem pendentes no Cerne. Não são impedimentos para o estudo do recorte existente. |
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
- Pendências da Etapa 04.1 continuam exatamente como acima. A Etapa 06 está documentada abaixo; publicação depende de autorização futura.

## Etapa 06 — fronteiras que continuam abertas

- A versão pública é 2D em Rust/WASM e Canvas 2D. Bevy, execução nativa, WebGPU, importação/exportação de arquivos e parser estrito pertencem à branch de desenvolvimento. Não descrevê-los como recursos publicados.
- Living Agriculture, cadeias de produção e Living Economy seguem planejadas. A validação manual e as decisões de regras não foram supridas por esta entrega editorial.
- Não há benchmark confiável do jogo 2D nas fontes inspecionadas. Dados históricos HD-2D não certificam a branch atual nem a demo pública. Lighthouse mede somente o portfólio.
- CI HD-2D do SHA analisado falhou no Clippy do núcleo e pulou testes de unidade, apesar de STATUS relatar testes locais aprovados. Não declarar validação integral.
- Capturas HD-2D são históricas, anteriores a upgrades posteriores. Pixels públicos foram capturados nesta sessão. Nenhuma imagem artificial foi usada.
- Fira Sans tem licença OFL; os demais assets são procedurais e descritos como “licença do projeto”, sem LICENSE geral encontrado. Não inferir licença aberta.
- Nenhuma atribuição de trabalho exclusivamente manual/humano foi criada. Desenvolvimento independente assistido por IA explicitado.
- Etapa 07 concluída no recorte abaixo; experiências profissionais e demais pendências continuam preservadas.

## Etapa 07 — limites editoriais preservados

- 14 áreas são o plano curricular; 38 aulas produzidas/revisadas são o estado relatado. Revisão assistida por IA, validação estrutural/compilação e revisão independente do mérito pedagógico são condições distintas. Não se declarou currículo completo, eficácia educacional ou quantidade de alunos.
- Cerne não foi apresentado como release v1.0: package.json 0.2.0, sem tags e sem releases encontradas, critérios editoriais e de mérito abertos. Conteúdo no repositório não implica publicação pública da plataforma.
- Validação recente Windows ad1e865 é histórica. JSON da Fase 3 c901be6 e Apple f6eae90 são anteriores; não certificam todas as plataformas atuais. Nenhum dos oito portões foi reexecutado nesta sessão.
- Corrida de Container.remove() medida e corrigida, mas a asserção original não foi reproduzida: vínculo causal com as seis falhas originais permanece inferido. Um PASS não elimina a possibilidade de intermitência.
- Compiler Explorer e preparo das dependências podem precisar de rede. Nativo não isola; Docker não garante segurança absoluta; relatórios coerentes continuam forjáveis. Unreal usa instalação externa.
- Capturas reais de fases anteriores, sem alegar visual atual. Gráfico Ryzen é extraído do JSON histórico; screenshot Performance é Apple M5, separado. Nenhum speedup novo ou comparação entre arquiteturas foi inventado.
- Desenvolvimento independente assistido por IA explicitado. Fontes, hashes e proveniência em evidence/etapa-07/CERNE_SOURCES.md. Sem publicação ou início da Etapa 08.
