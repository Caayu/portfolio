# Evidências — Etapa 05 / estudo técnico da AGI Engine

2026-12-07. Portfólio: `feat/portfolio-v2`, base aprovada `409ac2c6ebdfc664cfaf2675e3d24a1d3197479e`. Commit de entrega: o commit que contém este documento. Escopo exclusivo: estudo da AGI Engine, link na prancha existente e documentação. Sem publicação, merge ou Etapa 06.

## Entrega e fontes

- Página: `projects/agi-engine/index.html`, nove capítulos estáticos, índice navegável sem JS, metadados próprios e caminhos relativos testados em `/portfolio/`.
- `case-study.css`: linguagem reutilizável de publicação técnica, sem framework ou dependência nova. A home recebeu um link destacado, mantendo o GitHub direto. Nenhuma alteração de experiência profissional.
- Dois diagramas HTML/CSS derivados do código (responsabilidades reais e gravação/submissão D3D12); gráfico de broadphase com dados de CSV, escalas explicitadas e contexto de medição. Três capturas reais otimizadas, sem imagens inventadas.
- Versão editorial: main da engine `76d22e13d03dd62ab25d2718c19fbb1722028253`, integração documentada v0.6.7D, CMake 0.6.6. README v0.2.1/Playground v0.5 identificado como desatualizado. Somente leitura da engine.
- [AGI_ENGINE_SOURCES.md](AGI_ENGINE_SOURCES.md): matriz de afirmações, commits, arquivos, métodos e limitações. [SOURCE_EXCERPTS.md](SOURCE_EXCERPTS.md): trechos dirigidos do código. [branches.json](branches.json) e [recent-commits.json](recent-commits.json): referências consultadas. Não se agregou funcionalidade por nome de branch.
- As três decisões são rastreáveis às ADRs 0007 (duas árvores e fallback), 0005 (TRS/constantes compartilhadas) e 0002 (publicação por epochs). Autoria declarada como desenvolvimento independente assistido por IA, preservando os créditos dos assets.

## Verificação de navegador

Playwright 1.65.2, Chrome 158.0.8127.108, DPR 1. Home e estudo nos cinco tamanhos: **1920×1080, 1440×900, 768×1024, 390×844 e 320×568**. Capturas de viewport, página completa e regiões em [screens/](screens/), inspecionadas visualmente. Nenhum overflow global ou local; imagens carregadas, dimensões reservadas, diagramas legíveis e console sem erros/avisos ou falhas de rede.

- [browser-checks.json](browser-checks.json): matriz completa de home + estudo após a correção da tabela móvel. [browser-checks-case-final.json](browser-checks-case-final.json): repetição dos cinco viewports somente do estudo após a estabilização de título/capa. Este último é a referência visual final da página nova.
- 65 links do estudo percorridos por Tab com foco visível ≥2 px nos cinco tamanhos; destinos de âncoras existentes e índice com navegação verificada. Link da home exercitado por teclado; GitHub preservado.
- Nove capítulos e três imagens no estudo sem JS nos cinco tamanhos; home conserva seu conteúdo e o link do estudo também funciona sem JS. Reduced motion: scroll auto e zero elementos com animação/transição no estudo.
- Links internos respondem 200 sob `/portfolio/`; fontes remotas de navegação respondem 200 por HEAD, com redirects seguidos: [external-links.json](external-links.json). A única resposta 404 é a URL canônica **futura** do estudo em produção: foi consultada por ser um `link[rel=canonical]`, não é um link de navegação quebrado. Ela não foi publicada nesta etapa.
- Menu móvel e controles do visualizador da home continuam funcionando. A pendência anterior do menu móvel sem JS não foi alterada nesta etapa.

### Preservação

[source-preservation.json](source-preservation.json) compara o checkout com a base aprovada: `index.html` só adiciona CTA e cache key; `style.css` só adiciona regras `.repo-link.case-link`; 19 arquivos existentes (scripts, favicon e assets) preservados, normalizando LF/CRLF nos textos e comparando binários por SHA-256.

O topo e hero são iguais em pixels nos cinco viewports (zero pixels alterados). Experiência, tecnologias, contato e demais pranchas têm HTML e dimensões idênticos. Seu deslocamento vertical após o novo link muda a fase de rasterização e pode gerar diferenças nos recortes; não se reivindica igualdade pixel a pixel dessas regiões. O script registra dimensões DOM e diferenças de imagem, alinhando apenas a origem Y do recorte a pixels inteiros. A alteração legítima fica restrita à prancha AGI.

O teste inicial detectou conteúdo da tabela excedendo seu contêiner em 320 px (sem overflow global). A tabela passou a registros rotulados até 480 px; matriz refeita e aprovada. Fontes, conteúdo e hierarquia dos dados permanecem acessíveis.

## Lighthouse — resultados reais de laboratório

Lighthouse 13.7.0, Chrome headless novo por execução, GPU desabilitada na auditoria, Node 24.12.0, Windows 11 build 26300, Ryzen 7 5800X, 16 CPUs lógicas, ~31,93 GiB RAM reconhecida. Servidor estático local com gzip e atraso uniforme de 100 ms/resposta, mobile padrão e `desktop-config`, throttling **simulado**. Três execuções por página/perfil, sem auditoria de navegador concorrente. Medianas abaixo; todas as 12 execuções finais deram 100 nas quatro categorias e TBT 0.

| Página / perfil | Performance | A11y | Best Practices | SEO | CLS | LCP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home / mobile | 100 | 100 | 100 | 100 | 0,018383 | 968 ms |
| Home / desktop | 100 | 100 | 100 | 100 | 0,009747 | 423 ms |
| Estudo / mobile | 100 | 100 | 100 | 100 | 0,006566 | 1.430 ms |
| Estudo / desktop | 100 | 100 | 100 | 100 | 0,012291 | 532 ms |

Transferência inicial mediana: home 269.537 / 354.910 B, estudo 231.346 / 277.686 B (mobile/desktop). Contraste automático aprovado nos dois perfis/páginas. Metas P≥95 e CLS<0,05 cumpridas. Isso não é resultado de campo nem validação de produção.

[lighthouse-compare.json](lighthouse-compare.json) reúne as 12 execuções finais; `lh-{home,case}-{mobile,desktop}-{1,2,3}.json` são relatórios completos. A home foi medida na campanha inicial; após a correção isolada do estudo, só esse estudo foi reavaliado, preservando os números reais da home.

O título móvel inicialmente mudava de uma para duas linhas na troca de fonte: CLS 0,075953 e Performance 99 no estudo. Quebra explícita até 480 px e proporção reservada da capa reduziram a mediana para 0,006566, com Performance 100, sem preload de fontes ou JS. [lighthouse-initial.json](lighthouse-initial.json) registra a primeira campanha; [initial-case-mobile-1.json](initial-case-mobile-1.json) preserva diagnóstico de layout shifts. As duas outras amostras mobile finais foram 0 e 0,006566. Nenhuma medição inicial foi apresentada como resultado final.

## Capturas e reprodução

Prévia desktop: [1440×900](screens/case-1440x900.png); mobile: [390×844](screens/case-390x844.png). Os diagramas, performance, demonstração, home/prancha e versões sem JS têm arquivos próprios na mesma pasta. [images.json](images.json) contém hashes e tamanhos dos assets da engine; todos são WebP derivados de capturas reais com fontes fixadas.

Ferramentas arquivadas em `tools/`, executadas a partir de `caayu-portifolio/.audit-tools` (dependências de auditoria já existentes, fora do runtime). Copiar os `.mjs` para lá antes de executar; ajustar caminho do Chrome se necessário. Na raiz do workspace, em terminais separados:

```powershell
# Base somente leitura para comparação; extrair o archive em .audit-tools/etapa05-before.
New-Item -ItemType Directory -Force .audit-tools/etapa05-before | Out-Null
git -C github-pages archive 409ac2c -o ../.audit-tools/etapa05-before.tar
tar -xf .audit-tools/etapa05-before.tar -C .audit-tools/etapa05-before
node .audit-tools/serve5.mjs .audit-tools/etapa05-before 5131 100
node .audit-tools/serve5.mjs github-pages 5132 100
node .audit-tools/checks5.mjs
node .audit-tools/checks5.mjs --case-only
node .audit-tools/preservation5.mjs
node .audit-tools/links5.mjs
# Executar Lighthouse sem os testes de navegador em paralelo:
node .audit-tools/lighthouse5.mjs github-pages/docs/evidence/etapa-05 home=http://localhost:5132/portfolio/ case=http://localhost:5132/portfolio/projects/agi-engine/
```

`agi-images.mjs` reproduz os derivados quando os três PNGs originais fixados no inventário forem colocados em `.audit-tools/agi-source-images/{village,collision,lab}.png`. Apenas reencoda/redimensiona, sem geração de conteúdo.

## Limites

Nenhum build, CTest, benchmark ou playtest da engine nesta sessão. Os resultados nativos são históricos e atribuídos às respectivas versões e fontes. A baseline PERF-01 referencia brutos em disco local que não foram conferidos. Playtest D pendente e gravidade lateral reprovada/congelada. Não houve teste com leitor de tela, Safari/Firefox ou aparelho físico. Pendências editoriais da Etapa 04.1 continuam preservadas. A URL pública da nova página só funcionará após publicação futura explicitamente autorizada.
