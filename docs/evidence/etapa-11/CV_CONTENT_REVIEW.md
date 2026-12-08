# Etapa 11 - revisão dos quatro currículos candidatos

2026-12-08, America/Sao_Paulo. Base do complemento: `d7ebb7d96c8591cc4b64be5bd4f663b95b56d557`, branch `feat/portfolio-v2`. Conclusão técnica, sem aprovação editorial integral inferida, merge, publicação ou Etapa 12.

## Fontes autorizadas e decisões

- [Confirmação direta do proprietário](complemento/OWNER_CONFIRMATIONS.md): disponível para novas oportunidades; cargos desejados Senior Frontend Engineer, Senior Full-Stack Engineer, Senior Software Engineer, Backend Engineer e Gameplay Engineer; sem experiência profissional anterior a abril de 2019; sem formação acadêmica concluída; português nativo e inglês avançado autodeclarado; URL exata do LinkedIn.
- `index.html`/`en/index.html` da base: 12 vínculos profissionais e todos os cargos/períodos/responsabilidades confirmados. Software preserva os parágrafos completos; Gameplay usa resumos proporcionais do mesmo registro, sem duplicar a identidade dos vínculos. A comparação com os HTMLs da base é independente da validação dos PDFs.
- Estudos existentes AGI Engine, Vale Verde, Cerne e laboratório de computação gráfica, em ambos os idiomas, e evidências das etapas 05-07/09. Nenhum estudo, renderizador ou repositório dos produtos alterado ou novamente auditado.
- AGI sustenta C++20/Direct3D 12, rendering forward, matrizes/normais, física AABB/controlador cinemático, RAII, handles geracionais, armazenamento denso, arenas/fences e profiling CPU/GPU/memória. Vale Verde mantém Rust/WASM 2D público separado do HD-2D experimental. Cerne mantém execução C++/GDB/Docker e experimentos, com mérito/release em revisão. Laboratório sustenta álgebra linear, referenciais/projeção/normais e Canvas 2D, sem alegar WebGL/PBR.
- Nome, GitHub e e-mail já documentados. LinkedIn fornecido pelo proprietário: `https://br.linkedin.com/in/caio-henrique1308`. Validação estrutural de esquema/host/caminho e uso consistente; a tentativa de leitura automatizada retornou indisponibilidade. Nenhuma inspeção de conteúdo, identidade profissional ou validação pública do perfil foi alegada.

## Cronologia e pendências encerradas

Substituídas as afirmações de mais de oito anos no texto e nos metadados das duas homes. Nos quatro currículos e homes, a experiência é situada em uma **trajetória de mais de sete anos iniciada em abril de 2019**. Essa redação não soma abril/2019-dezembro/2026 como tempo trabalhado, nem preenche lacunas ou sobreposições. Não foi calculado ou certificado tempo acumulado de emprego. O proprietário confirmou que não há experiências anteriores a abril de 2019.

Disponibilidade, cinco cargos desejados, início da trajetória, correção cronológica, formação, nível de inglês e LinkedIn estão resolvidos nos registros 02/04/10/11 de STATUS, ROADMAP e CONTENT_PENDING. Formação omitida por decisão confirmada de ausência de conclusão acadêmica; não há seção vazia ou solicitação de dados para preenchê-la. Nenhum certificado adicionado. Idiomas: Português nativo / Portuguese: Native; Inglês avançado autodeclarado / English: Advanced (self-reported). Sem CEFR, fluência ou certificação.

## Dois direcionamentos, uma base de fatos

**Software Engineering:** posicionamento sênior em engenharia de software, frontend, full-stack e backend; prioridade à experiência profissional, React/TypeScript, Node.js/NestJS, arquitetura frontend, sistemas financeiros, multi-tenancy, Clean Architecture, eventos, APIs REST/GraphQL, integrações e qualidade. Três projetos independentes aparecem como diferenciais complementares. Competências distinguem foco, contexto e experiência complementar.

**Gameplay Engineering:** transição explícita para gameplay, gráficos e engines. Projetos independentes assistidos por IA na primeira página; os 12 vínculos profissionais de web/finanças na segunda demonstram base de arquitetura, integrações e qualidade. Não se declara senioridade profissional em jogos, vínculo com estúdios ou domínio avançado de Unreal. Nenhum projeto foi convertido em emprego. AGI, Vale Verde, Cerne e laboratório têm quatro links de estudo localizados. Material Studio e VendaGuard continuam no portfólio.

Ordem profissional por término e início decrescentes: Nkey, Cadmus 2026, Fidúcia SCM, Caixa Vida e Previdência, RD, act digital, Accenture Brasil, Entelgy, IOUU, Cadmus 2019/2020, Tegra e Bonsai UX. Cargos e datas idênticos aos confirmados; Cadmus separadas e sobreposições sem explicações inventadas. Sem clientes, métricas ou liderança criados.

## Fontes e geração

[JSON editável](../../cv/content.json), [gerador único](../../cv/generate.py), [versões](../../cv/requirements.txt) e [instruções](../../cv/README.md). Dados comuns e funções de layout compartilhados pelos quatro documentos; variantes mudam prioridade, resumo, competências e descrição dos projetos. Nomes de saída:

- `caio-henrique-software-engineer-pt.pdf`
- `caio-henrique-software-engineer-en.pdf`
- `caio-henrique-gameplay-engineering-pt.pdf`
- `caio-henrique-gameplay-engineering-en.pdf`

Todos em `assets/cv/`, duas páginas A4 por arquivo, uma coluna e texto real. Helvetica, corpo 10 pt e notas/resumos compactos 9,3 pt; hierarquia por título/cargo/período, sem foto, barras/gráficos de competências ou dados pessoais adicionais. `.gitattributes` impede conversão LF/CRLF dos PDFs. ReportLab com metadados invariantes, reprodução byte a byte; sem framework/dependência no site.

## Validação e integração

- [Validação dos quatro PDFs](complemento/pdf-validation.json): parser estrito, duas extrações independentes com conteúdo/ordem idênticos, 12 empresas/cargos/períodos por documento, disponibilidade/idiomas, links anotados e limites de página. Sem imagens, placeholders ou caracteres ausentes. Sete links por Software e oito por Gameplay, incluindo LinkedIn nos quatro. Oito páginas renderizadas por Poppler e inspecionadas visualmente; textos extraídos e PNGs em `complemento/`.
- [Homes e contato](complemento/checks.json): 20 casos (PT/EN × cinco viewports × JS ligado/desligado), oito downloads por Tab/Enter com bytes conferidos, quatro cenários Clipboard API simulada (sucesso/permissão negada com seleção) e 43 links locais HTTP200. Downloads e mailto funcionam sem JS; cópia fica oculta. Nenhuma mensagem enviada, recebimento confirmado ou clipboard pessoal alterado.
- Duas opções de currículo no idioma da home, com rótulos solicitados e PDF identificado; GitHub, LinkedIn e e-mail. URL/mailto/cópia de `henrycay@outlook.com` consistentes. Todos os controles acessíveis por teclado e foco, sem sobreposição/overflow, erros/avisos ou recursos/imagens quebrados.
- Composição/DOM do hero preservada, exceto os dois trechos de texto autorizados; quebras naturais respondem ao conteúdo. Projetos, experiência e tecnologias das homes idênticos. CSS, app.js, renderer, fontes e as outras 12 páginas intactos. Capturas de contato e hero nos cinco tamanhos em `complemento/screens/`.
- Lighthouse apenas nas homes PT/EN, mobile/desktop, três execuções por combinação, mesma metodologia anterior. [Resultados finais e limites](complemento/README.md). Nenhuma repetição das 84 execuções da Etapa 10 ou das suítes dos produtos.

## Revisão final ainda necessária

O proprietário deve aprovar editorialmente a integralidade das traduções e dos quatro candidatos. Confirmações factuais não foram interpretadas como aprovação dessa redação. Revisão desta entrega assistida por IA, sem revisão humana nativa alegada.

Publicação exige autorização futura. Links canônicos de estudos são destinos futuros conferidos localmente. Validação restrita a Chrome/Windows e mobile emulado, sem aparelho físico/outros motores/leitor de tela ou ATS comercial. A estrutura favorece extração, sem certificação ATS universal ou PDF/UA; PDFs sem tags. Demais pendências técnicas/editoriais dos projetos independentes permanecem. A entrega inicial em `d7ebb7d` e seus artefatos diretamente em `etapa-11/` são históricos, anteriores às confirmações.
