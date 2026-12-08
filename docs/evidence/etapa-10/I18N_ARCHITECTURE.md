# Internacionalização — Etapa 10

Base: `dc88123d45faba1409248fd7029e432071c65381`. Trabalho restrito à branch `feat/portfolio-v2`; URLs canônicas descrevem destinos de publicação futura, não comprovam deploy.

## Mapeamento

| Português preservado | Inglês americano |
| --- | --- |
| `/portfolio/` | `/portfolio/en/` |
| `/portfolio/projects/agi-engine/` | `/portfolio/en/projects/agi-engine/` |
| `/portfolio/projects/vale-verde/` | `/portfolio/en/projects/vale-verde/` |
| `/portfolio/projects/cerne/` | `/portfolio/en/projects/cerne/` |
| `/portfolio/projects/material-studio/` | `/portfolio/en/projects/material-studio/` |
| `/portfolio/projects/vendaguard/` | `/portfolio/en/projects/vendaguard/` |
| `/portfolio/lab/toroidal-knot/` | `/portfolio/en/lab/toroidal-knot/` |

## Decisões e manutenção

HTML completo por idioma, sem framework, CMS ou tradução do conteúdo principal no navegador. CSS, fontes, screenshots originais, assets, matemática e renderer permanecem únicos. `i18n.js` contém somente mensagens dinâmicas da navegação, cópia e bancada; o atributo `html lang` escolhe o vocabulário. A home não importa o laboratório.

O seletor tem dois links reais, `lang`, `hreflang` e `aria-current="page"`. Funciona sem JS. IDs de seção permanecem iguais nos pares; `language.js` acrescenta o fragmento atual ao link correspondente como melhoria progressiva. Sem JS a troca preserva a página e o índice estático permite reencontrar a seção. Não há detecção de idioma ou redirecionamento automático.

Manutenção cotidiana: editar o mesmo trecho nos dois HTMLs; preservar IDs, blocos de código, versões, números e fontes; traduzir atributos acessíveis e metadados; executar a verificação de paridade. Mudanças numéricas devem ser aprovadas na origem antes da tradução. Estados publicado/implementado/experimental/planejado não são intercambiáveis. Manter capturas originais e localizar apenas suas legendas.

`tools/translate.mjs` e `translations/*.json` registram a tradução inicial a partir do commit fixado, por segmento textual. São ferramentas de autoria, não dependências de runtime. Não regenerar a partir dessa base após atualizar conteúdo: isso sobrescreveria revisões posteriores. Para reproduzir esta entrega, executar na pasta pai do checkout: `node github-pages/docs/evidence/etapa-10/tools/translate.mjs build`, depois `node github-pages/docs/evidence/etapa-10/tools/pairs.mjs`. Atualizações futuras devem editar os pares diretamente ou atualizar conscientemente a base e os mapas antes de gerar.

Links de navegação e recursos são relativos; canonical, Open Graph, alternates e sitemap usam o destino absoluto esperado em GitHub Pages. Os três alternates por página são recíprocos: pt-BR, en-US e x-default português. Não duplicar binários por idioma.

Os seis SVGs explicativos conservam uma única geometria e dois vocabulários em `tspan` com `xml:lang`. O fragmento `#en` ativa o rótulo inglês por CSS `:root:target`; sem fragmento aparece o português. Não depende do idioma do navegador nem de JavaScript. Os HTMLs ingleses usam o fragmento tanto em `img src` quanto em `source srcset`; alt e legenda ficam no HTML correspondente. `tools/svg-labels.mjs` registra essa transformação inicial. Nenhuma imagem raster ou caminho geométrico foi duplicado.

Em telas de até 380 px, a marca e os controles do cabeçalho recebem ajustes locais de tamanho para evitar sobreposição. O hero conserva sua composição e o renderer é inalterado. Com scripting desativado, a navegação principal mobile aparece em uma linha adicional; com JS, preserva o menu expansível existente.

## Checkpoints

- A: arquitetura, seletor e home. Links ingleses dos estudos/laboratório são destinos ainda em construção até B/C; não equivalem a páginas já concluídas.
- B: cinco estudos, sem reabrir investigação dos repositórios dos projetos.
- C: laboratório e mensagens dinâmicas, sem alterar algoritmos.
- D: matriz completa, SEO, Lighthouse e documentação final. Aprovação editorial do proprietário permanece pendente.
