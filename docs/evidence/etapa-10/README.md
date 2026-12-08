# Etapa 10 — internacionalização PT/EN

Data: 2026-12-08 (America/Sao_Paulo). Base aprovada dc88123d45faba1409248fd7029e432071c65381; branch feat/portfolio-v2. Conclusão técnica das 14 páginas na branch, sem merge ou publicação. Aprovação editorial final do proprietário continua pendente.

## Páginas e arquitetura

Home, cinco estudos (AGI Engine, Vale Verde, Cerne, Material Studio e VendaGuard) e laboratório de seis capítulos, em pt-BR/en-US. URLs portuguesas preservadas; inglês sob en/. HTML completo sem JS para conteúdo, índice e seletor. [Mapeamento e manutenção](I18N_ARCHITECTURE.md), [glossário](TECHNICAL_GLOSSARY.md) e [revisão em duas passagens](TRANSLATION_REVIEW.md).

CSS, fontes, 43 assets existentes, matemática e renderer compartilhados; sem framework ou biblioteca de i18n. malha-core.js, malha.js, case-study.css e estilos específicos dos estudos idênticos à base. Seis SVGs mantêm uma geometria e rótulos PT/EN selecionados por fragmento CSS, sem JavaScript. i18n.js concentra somente mensagens dinâmicas. A home não carrega o código do laboratório.

## Conteúdo e SEO

Paridade de tags, IDs, identificadores e comandos nos sete pares; somente quatro fórmulas exibidas localizam a notação decimal. Números verificados por segmento, com datas e ordinais revisados em contexto. Estados publicados/experimentais/planejados, autoria assistida por IA, limites e benchmarks históricos preservados; os repositórios dos projetos não foram investigados novamente. [Conferência numérica](editorial-numbers.json).

Title/description e Open Graph localizados, lang correto, canonical autorreferente, hreflang recíproco e x-default português em todas as páginas. Sitemap com 14 URLs canônicas; 148 referências relativas de recursos resolvidas em disco. [Verificação SEO](seo.json). URLs absolutas descrevem destinos futuros e não são alegadas como publicadas.

## Validação

- [Matriz final](checks-final.json): 140 casos = 14 páginas × cinco viewports × JS ligado/desligado. 1920×1080, 1440×900, 768×1024, 390×844 e 320×568. Sem overflow, interseção no cabeçalho, erros/avisos de console ou falhas de imagens/recursos. Metadados, âncoras, 274 links locais, idioma, foco visível, Tab e troca real PT/EN por Enter verificados, inclusive sem JS.
- [Interações e preservação](interaction.json): 280 comparações de canvas iguais à base (home: dois modos; lab: cinco; quatro poses; cinco tamanhos; dois idiomas). Dez casos completos da bancada, cinco estágios, dois sliders incluindo extremos, normais nos modos permitidos, reset, setas/Home e troca por âncora. Quatro casos de mensagens da home: menu/Escape e cópia com sucesso/fallback em ambos os idiomas. Doze variantes de diagramas com rótulos visíveis no idioma esperado e geometria igual à base.
- [Revalidação editorial dirigida](checks-editorial.json): 50 casos adicionais nas cinco páginas inglesas com ajustes finais de espaços/artigo e notação decimal, nos cinco viewports e com/sem JS; sem overflow, sobreposição ou falhas de recursos.
- [Matemática](math-tests.txt): nove testes existentes reexecutados e aprovados após a integração de módulos, sem alterar algoritmos.
- [Lighthouse](LIGHTHOUSE.md): 84 execuções, Performance 99–100, demais categorias com mínimos 100/100/100; CLS máximo 0,030783. Todas cumprem as metas; 0 warnings.

## Capturas e expansão de texto

162 arquivos de imagem em [screens](screens/): matriz de 140 capturas (página inteira com JS, viewport sem JS), 12 diagramas completos e folhas de contato por tamanho/estado. [Expansão do inglês](TEXT_EXPANSION.md) registra separadamente a sobreposição inicial em 320 px, corrigida, e as quebras legítimas de títulos/legendas. Inspeção visual complementa os testes de geometria; screenshots não certificam leitor de tela.

[Home EN 320](screens/en-home-320.jpg) · [Cerne EN 1440](screens/en-cerne-1440.jpg) · [Laboratório EN 390](screens/en-toroidal-knot-390.jpg) · [Diagrama tubular EN](screens/diagram-tube-mobile-en.png).

## Reprodução

Executar na pasta pai do checkout; as dependências de auditoria já existentes ficam em .audit-tools, sem adição ao runtime:

```text
node github-pages/docs/evidence/etapa-10/tools/checks.mjs
$env:I18N_EN_ONLY='1'
node github-pages/docs/evidence/etapa-10/tools/checks.mjs projects/agi-engine/index.html projects/vale-verde/index.html projects/cerne/index.html projects/material-studio/index.html lab/toroidal-knot/index.html
Remove-Item Env:I18N_EN_ONLY
node github-pages/docs/evidence/etapa-10/tools/interaction.mjs
node --test github-pages/docs/evidence/etapa-09/tools/math.test.mjs
node github-pages/docs/evidence/etapa-10/tools/seo.mjs
node github-pages/docs/evidence/etapa-10/tools/editorial.mjs
node github-pages/docs/evidence/etapa-10/tools/lighthouse.mjs
node github-pages/docs/evidence/etapa-10/tools/screens.mjs
node github-pages/docs/evidence/etapa-10/tools/report.mjs
```

Lighthouse deve rodar sozinho, sem os demais scripts de navegador concorrentes. Scripts de geração inicial não devem sobrescrever manutenção posterior; ver arquitetura.

## Limites, pendências e commits

Validação em Chrome/Windows headless; mobile emulado. Sem aparelho físico, outros motores ou leitor de tela real. Conteúdo dos screenshots originais e documentos de evidência de etapas anteriores permanece em seu idioma de origem. Com JS desativado, a troca preserva a página; a âncora é melhoria progressiva com JS. Links externos aprovados foram preservados e comparados à base, sem repetir auditorias dos cinco projetos. Não houve revisão por falante nativo humano.

Pendentes: aprovação editorial final do proprietário; disponibilidade atual/tipo de oportunidade; possíveis experiências anteriores a abril de 2019. Limitações próprias dos produtos permanecem registradas. Sem currículo, Journal, merge na main, deploy ou Etapa 11.

Checkpoints enviados a origin/feat/portfolio-v2: A 459f4d7; B ff0b8d4; C f7a5046. D é o commit final que contém este relatório e as evidências completas, identificável em git log e na entrega do chat.
