# Etapa 11 - revisão dos currículos candidatos

Data: 2026-12-08 (America/Sao_Paulo). Base aprovada: `855e51c70fce67daea04c0d9e11c1b9f7a07c0b2`. Branch: `feat/portfolio-v2`. **Implementação técnica concluída; aprovação editorial do proprietário pendente.** Sem merge, publicação ou início da Etapa 12.

## Fontes profissionais

- `index.html` e `en/index.html` da base: 12 experiências, cargos, períodos, responsabilidades e tecnologias já confirmados. Comparação automatizada independente em `tools/checks.mjs` confirma que os registros do JSON coincidem com esses HTMLs.
- `docs/STATUS.md`, `ROADMAP.md`, `DESIGN_DIRECTION.md` e `CONTENT_PENDING.md`: escopo aprovado, direção visual e lacunas. Briefing da Etapa 11: objetivos de candidatura e limites editoriais.
- Estudos existentes `projects/agi-engine/`, `projects/vale-verde/` e `projects/cerne/`, suas versões inglesas e documentação das Etapas 05-07: maturidade, tecnologias, autoria independente assistida por IA e limites. Sem nova auditoria dos repositórios dos produtos.
- Nome Caio Henrique, GitHub `https://github.com/Caayu` e e-mail `henrycay@outlook.com` já documentados. Nenhum perfil LinkedIn confirmado foi encontrado nas fontes fornecidas; omitido.

## Decisões editoriais

- Alvo: Senior Software Engineer, Senior Frontend Engineer e Full-Stack Software Engineer. Esses títulos indicam oportunidades buscadas; os cargos históricos permanecem como confirmados, sem promoção retroativa.
- Resumo prioriza engenharia web/financeira, React/TypeScript, frontend, Node.js/NestJS, REST/GraphQL, multi-tenancy, Clean Architecture, eventos, integrações e qualidade. Competências separam foco, contextos e experiência complementar; não há classificação uniforme de proficiência.
- Nenhuma quantidade de anos no currículo. A home e seus metadados ainda dizem mais de oito anos; a cronologia fornecida começa em abril de 2019. **Harmonizar essa afirmação com ambas as homes e metadados antes da publicação final**, após confirmação do proprietário. Hero preservado nesta etapa.
- Ordem decrescente por término, depois início: Nkey (04-11/2026), Cadmus (05-08/2026), Fidúcia SCM (07/2025-01/2026), Caixa Vida e Previdência (09-12/2024), RD (11/2022-06/2024), act digital (04-11/2022), Accenture Brasil (04/2021-04/2022), Entelgy (10/2020-01/2021), IOUU (07-09/2020), Cadmus (12/2019-03/2020), Tegra (08-11/2019), Bonsai UX (04-08/2019). Cadmus separadas, sobreposições preservadas sem explicações inferidas. Histórico descrito como seleção.
- Todas as responsabilidades confirmadas foram preservadas em texto compacto, sem acrescentar clientes, métricas, liderança ou experiência em estúdios de jogos. Desenvolvimento de jogos/gráficos é independente.
- Três projetos compactos: AGI Engine (C++20, Direct3D 12, física e profiling, em evolução), Vale Verde (2D Rust/WASM jogável; HD-2D experimental separado) e Cerne (plataforma em desenvolvimento, execução C++ real/GDB/Docker/performance, mérito/release em revisão). Autoria assistida por IA declarada na seção e três links de estudos localizados. Material Studio, VendaGuard e laboratório continuam no portfólio.
- Formação, certificados e idiomas omitidos por ausência de dados explicitamente confirmados. A versão inglesa não declara fluência. Sem placeholders, foto, telefone, endereço residencial ou informações privadas adicionais.
- Uma coluna, Helvetica, corpo 10 pt, notas 9,3 pt, metadados 9,4 pt, links de contato 9 pt, rodapé 8 pt. Duas páginas A4 em cada idioma; experiências inteiras e quebra após RD. Texto selecionável, seis links por PDF, sem barras/gráficos de competências. Compatibilidade de extração favorecida, sem certificação ATS universal.

## Fontes editáveis e processo

- [Conteúdo PT/EN](../../cv/content.json), [gerador](../../cv/generate.py), [dependências fixadas](../../cv/requirements.txt) e [instruções de reprodução](../../cv/README.md).
- Candidatos: [PT-BR](../../../assets/cv/caio-henrique-pt-br.pdf) e [EN-US](../../../assets/cv/caio-henrique-en-us.pdf). Geração com ReportLab; validador reexecuta e exige hashes idênticos. Nenhum framework/dependência adicionado ao runtime do site.
- Renderização Poppler: quatro PNGs `cv-pt-br-{1,2}.png` e `cv-en-us-{1,2}.png`, todos inspecionados visualmente. O Poppler do ambiente emite avisos sobre fontes opcionais ausentes na configuração global; não houve glifos ausentes ou falhas na renderização dos currículos.
- pypdf extrai a sequência lógica; pdfplumber extrai independentemente pela geometria. Ambos coincidem e preservam empresas, cargos, datas e todos os parágrafos. O rodapé é emitido após o corpo para manter sua posição na ordem lógica. Resultados/hashes/links em [pdf-validation.json](pdf-validation.json); textos completos em `cv-pt-br-text.txt` e `cv-en-us-text.txt`.
- `.gitattributes` protege os PDFs como binários, impedindo conversão LF/CRLF no checkout. Bytes staged comparados com os PDFs validados e idênticos; `git diff --cached --check` aprovado.
- PDFs sem imagens, cortes, texto fora da página ou placeholders; revisão das quatro páginas e dos acentos. O catálogo informa pt-BR/en-US. Não são PDFs com tags, não há alegação PDF/UA nem teste com ATS comercial/leitor de tela.

## Contato e validação

- Links estáticos nas duas homes: downloads PT/EN com idioma/formato identificados, GitHub e mailto existentes. Nenhum LinkedIn inventado. Hero, estudos, laboratório e renderizador preservados.
- Texto, `mailto:` e valor passado à cópia concordam com `henrycay@outlook.com`. Sucesso da API Clipboard e permissão negada verificados por API simulada no contexto do navegador, com status localizado e seleção alternativa. Nenhum e-mail real enviado, recebimento não confirmado, clipboard pessoal não alterado.
- Botão de cópia começa `hidden` e é habilitado pelo módulo; sem JS ficam disponíveis os downloads e o mailto, sem controle inoperante. GitHub e currículos acessíveis com Tab e Enter/foco visível. Links têm fundo lima local para que a faixa decorativa não prejudique o texto.
- 20 casos: duas homes × cinco viewports existentes (1920×1080, 1440×900, 768×1024, 390×844, 320×568) × com/sem JS. Sem overflow, sobreposição dos controles, recursos/imagens com falha ou erros/avisos. Oito downloads reais por teclado conferidos por conteúdo; quatro cenários de cópia. 41 links locais HTTP 200.
- 917 arquivos existentes fora do escopo preservados, incluindo as outras 12 páginas. Texto comparado considerando LF/CRLF; binários idênticos. Trecho das homes anterior ao contato idêntico, exceto versão do módulo no URL. CSS novo restrito ao contato; `malha.js`, `malha-core.js`, `case-study.css`, estudos e fontes intactos. [checks.json](checks.json).
- Capturas dos dois idiomas em todos os tamanhos, com/sem JS, em [screens](screens/). As dez com JS foram inspecionadas, além de amostras sem JS. Chrome/Windows e tamanhos emulados; sem aparelho físico, outros motores ou leitor de tela.
- Lighthouse dirigido somente às homes PT/EN, mobile e desktop, três execuções por combinação (12 finais). Mesmos defaults e throttling simulado anteriores, Chrome limpo por execução, servidor gzip e atraso de 100 ms por resposta. Resultados finais e limites em [README](README.md). Não foram repetidas as 84 execuções da Etapa 10.

## Pendências para o proprietário

- Aprovar editorialmente os dois candidatos e confirmar posicionamento/disponibilidade atuais. Revisão desta entrega assistida por IA, sem revisão nativa humana alegada.
- Confirmar possíveis experiências anteriores a abril de 2019 e harmonizar a quantidade de anos em ambas as homes/metadados antes da publicação.
- Se desejar incluir: instituição, curso, situação/períodos de formação; certificados verificáveis; idiomas e proficiências explicitamente confirmadas; URL correta do LinkedIn.
- Confirmar atualidade do e-mail; consistência técnica não prova entrega/recebimento. Aprovar publicação em etapa futura. URLs canônicas nos PDFs são destinos futuros, verificados localmente; não se alega que os novos estudos já estejam publicados.

A conclusão técnica permite revisar os candidatos na branch. A aprovação editorial e a autorização de publicação continuam separadas.
