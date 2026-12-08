# Etapa 11 - complemento profissional confirmado

2026-12-08, America/Sao_Paulo. Base `d7ebb7d96c8591cc4b64be5bd4f663b95b56d557`, `feat/portfolio-v2`. Implementação técnica concluída. Aprovação editorial integral das traduções e dos quatro currículos permanece pendente. Sem merge, publicação ou Etapa 12.

## Quatro candidatos

| Direcionamento | Português | Inglês | Páginas |
| --- | --- | --- | --- |
| Software Engineering | [PDF PT](../../../../assets/cv/caio-henrique-software-engineer-pt.pdf) | [PDF EN](../../../../assets/cv/caio-henrique-software-engineer-en.pdf) | 2 A4 cada |
| Gameplay Engineering | [PDF PT](../../../../assets/cv/caio-henrique-gameplay-engineering-pt.pdf) | [PDF EN](../../../../assets/cv/caio-henrique-gameplay-engineering-en.pdf) | 2 A4 cada |

[Fonte editável e geração compartilhada](../../../cv/README.md), [confirmações autorizadas](OWNER_CONFIRMATIONS.md) e [revisão de conteúdo](../CV_CONTENT_REVIEW.md). Software preserva as 12 experiências completas e três projetos complementares; Gameplay traz quatro projetos independentes assistidos por IA na primeira página e as 12 experiências compactas na segunda. Transição explícita; sem senioridade profissional em jogos, emprego em estúdio ou domínio de Unreal inventados.

Disponibilidade e idiomas nos quatro: português nativo; inglês avançado autodeclarado, sem fluência/CEFR/certificação. Formação omitida por confirmação de ausência de conclusão acadêmica. LinkedIn confirmado nos quatro PDFs e nas duas homes. Mais de sete anos situa a trajetória iniciada em abril de 2019, sem converter o intervalo em emprego contínuo nem somar lacunas/sobreposições. Pendências factuais das etapas 02/04/10/11 encerradas, com revisão editorial ainda separada.

## PDFs: texto e inspeção

[pdf-validation.json](pdf-validation.json): parser estrito; duas páginas A4 por arquivo; pypdf e pdfplumber concordam em conteúdo e ordem; todas as empresas/cargos/períodos, disponibilidade e idiomas verificados; sem imagens/placeholders/texto fora da página. Rodapé ao fim de cada fluxo. Reprodução byte a byte confirmada; PDFs protegidos como binários no Git. Sete links por Software e oito por Gameplay.

Oito PNGs renderizados com Poppler e inspecionados visualmente:

- Software PT: [página 1](software-engineer-pt-1.png), [página 2](software-engineer-pt-2.png), [texto extraído](software-engineer-pt-text.txt).
- Software EN: [página 1](software-engineer-en-1.png), [página 2](software-engineer-en-2.png), [texto extraído](software-engineer-en-text.txt).
- Gameplay PT: [página 1](gameplay-engineering-pt-1.png), [página 2](gameplay-engineering-pt-2.png), [texto extraído](gameplay-engineering-pt-text.txt).
- Gameplay EN: [página 1](gameplay-engineering-en-1.png), [página 2](gameplay-engineering-en-2.png), [texto extraído](gameplay-engineering-en-text.txt).

Helvetica, uma coluna, texto selecionável e layout minimalista; corpo 10 pt e notas compactas 9,3 pt. Sem fotografia, gráficos de competências ou dados pessoais irrelevantes. Não se alega certificação ATS universal, PDF/UA ou teste em ATS comercial/leitor de tela. PDFs sem tags. Avisos globais do Poppler sobre fontes opcionais não causaram glifos ausentes ou falhas nas renderizações.

## Homes, contato e preservação

[checks.json](checks.json): 20 casos, duas homes × cinco viewports existentes × JS ligado/desligado. Oito downloads reais por Tab/Enter com bytes/hashes conferidos, quatro cenários Clipboard API simulada e 43 links locais HTTP200. Foco visível, teclado e fallback sem JS aprovados; sem overflow, sobreposição de controles, erros/avisos de console ou imagens/recursos quebrados. Nenhum e-mail enviado, recebimento alegado ou clipboard pessoal alterado.

Rótulos PT: Currículo — Engenharia de Software / Currículo — Engenharia de Gameplay. EN: Resume — Software Engineering / Resume — Gameplay Engineering. Idioma e PDF identificados; cada home aponta para as duas variantes de seu idioma, ao lado de GitHub e LinkedIn. E-mail/mailto/cópia consistentes com henrycay@outlook.com. [Estrutura e integração do LinkedIn](link-validation.json); acesso automatizado ao perfil indisponível, sem validação de seu conteúdo.

962 arquivos existentes fora do escopo preservados na verificação, incluindo as outras 12 páginas. Hero mantém estrutura/atributos e composição, exceto resumo/disponibilidade autorizados; quebras de linha naturais podem mudar. Projetos, experiência e tecnologias das homes idênticos. CSS, app.js, renderer, fontes e estudos intactos. Trinta screenshots atuais em [screens](screens/): 20 de contato com/sem JS e dez do hero com JS. Inspeção visual dos dois idiomas e cinco tamanhos, além de amostras sem JS. Evidência inicial em `../` preservada como histórica.

## Lighthouse das homes

12 execuções finais, três por home/perfil mobile/desktop. Método anterior: Chrome limpo a cada execução, defaults Lighthouse, throttling simulado, gzip e 100 ms por resposta. Somente homes; sem repetir as 84 execuções da Etapa 10. [Dados completos](lighthouse/lighthouse-compare.json) e 12 relatórios JSON adjacentes.

| Home / perfil | P | Acessibilidade | Boas práticas | SEO | CLS mediano | LCP mediano | TBT mediano |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PT / mobile | 100 | 100 | 100 | 100 | 0,005750 | 1.355 ms | 16 ms |
| PT / desktop | 100 | 100 | 100 | 100 | 0,019415 | 502 ms | 0 ms |
| EN / mobile | 100 | 100 | 100 | 100 | 0 | 1.354 ms | 17 ms |
| EN / desktop | 100 | 100 | 100 | 100 | 0,008402 | 511 ms | 0 ms |

Todas as categorias 100 em todas as execuções; CLS máximo 0,019415, zero run warnings. P≥95 e CLS<0,05 atendidos. Resultados locais do portfólio, não métricas de campo nem validação dos produtos.

## Reprodução e limites

Na raiz do repositório: `python docs/cv/generate.py`, depois `python docs/evidence/etapa-11/tools/validate_pdf.py`. Requer os pacotes fixados e Poppler; não há dependência nova no site.

Na pasta de workspace que contém `github-pages` e a bancada `.audit-tools` existente: `node github-pages/docs/evidence/etapa-11/tools/checks.mjs` e `node github-pages/docs/evidence/etapa-11/tools/lighthouse.mjs`. Reutilizam Playwright/Lighthouse/Chrome anteriores; permissão local de navegador foi necessária no ambiente. Na raiz do repositório, `node docs/evidence/etapa-11/tools/final.mjs` confere hashes, evidências, estrutura do LinkedIn e links da documentação.

Chrome/Windows, mobile emulado; sem aparelho físico/outros motores/leitor de tela ou teste de entrega de e-mail. Servidor de ensaio anterior entrega PDF como octet-stream; downloads/binários aprovados. MIME/links canônicos futuros devem ser conferidos quando houver autorização de publicação. Revisão editorial integral permanece com o proprietário; demais limites dos projetos independentes preservados.
