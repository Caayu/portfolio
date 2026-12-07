# Evidências — Etapa 04 / experiência profissional

Data: 2026-12-07. Base aprovada: `65dd3a11881a1b5573d62f3c02c712de40f5cba3`. Somente experiência profissional e sua documentação; sem nova auditoria geral.

## Entrega editorial

Dez experiências do briefing do proprietário, sem pesquisa para preencher lacunas. Fidúcia é a matéria principal (engenharia financeira); Caixa e RD formam uma dupla (arquitetura e interfaces); Accenture ocupa uma matéria transversal (multiplataforma). As seis restantes ficam em lista cronológica inversa, sempre abertas. Empresas não foram transformadas em dez cards iguais. Ferramentas aparecem quando contextualizam a implementação; jogos e gráficos independentes saíram desta seção.

HTML estático com `h2` → `h3` → `h4`, vinte elementos `time` com mês ISO, áreas/cargos conforme fornecidos, sem supor cargo formal para Fidúcia, Caixa e RD. A seleção e as lacunas estão explícitas no site. Sem métricas, liderança ou resultados inventados.

## Verificação visual e funcional

- `screens/{1920x1080,1440x900,768x1024,390x844,320x568}-experiencia.png`: seção completa nos cinco viewports anteriores, DPR 1, fontes carregadas. Todas inspecionadas: datas legíveis, hierarquia e respiros preservados; colunas passam a sequência vertical no celular.
- `screens/{1440x900,390x844}-sem-js.png`: dez empresas e seus conteúdos disponíveis sem JavaScript.
- `browser-checks.json`: quatro matérias, seis registros, vinte datas; sem overflow global/local ou avisos/erros de console/rede nos cinco tamanhos. Teclado passa do último link de projetos ao e-mail com foco de 3 px; experiência é texto, sem controles artificiais. Menu móvel leva a `#experiencia`; toro responde a setas/Home e Malha; reduced motion sem transições/animações na seção.
- Topo e hero idênticos pixel a pixel nos cinco tamanhos. Projetos idênticos em quatro tamanhos; em 768 px, mesma geometria e apenas 101 pixels de 3.741.696 diferem por **1/255** em um canal (rasterização residual). O script exige dimensões iguais e diferença inferior a 0,01%; o resultado efetivo é 0,0027%.
- `source-preservation.json`: HTML fora da experiência idêntico após normalizar LF/CRLF; `app.js`, `malha.js` e assets preservados. CSS novo restrito a `.career*`; removidas regras obsoletas de `.experience-rows`, preservadas declarações compartilhadas com tecnologias/contato.
- Contraste automático Lighthouse aprovado nos dois perfis; mesmas cores de texto, lima e magenta sobre preto do projeto. `git diff --check` aprovado.

## Performance comparável

Mesmo método local anterior: Chrome headless instalado, Lighthouse 13.7.0, servidor com gzip e 100 ms por resposta, mobile padrão e desktop-config, throttling simulado, Chrome novo por execução, mediana de três. Antes e depois medidos na mesma sessão. Playwright 1.65.2 para capturas/testes (servidor sem latência).

| Perfil | CLS antes → depois | LCP antes → depois | Performance |
| --- | --- | --- | --- |
| Mobile | 0,018383 → 0,018383 | 972 → 978 ms | 100 → 100 |
| Desktop | 0,009747 → 0,009747 | 425 → 419 ms | 100 → 100 |

Acessibilidade, Best Practices e SEO: 100 em todas as execuções. TBT 0. Transferência inicial: mobile 267.110 → 268.858 bytes; desktop 352.486 → 354.231 bytes, aumento de ~1,7 KB pelo conteúdo/CSS. Sem dependências, fontes, imagens ou scripts novos no site.

`lighthouse-compare.json` contém todas as execuções resumidas; `lighthouse-depois-{mobile,desktop}.json` são os relatórios completos das execuções com LCP mediano.

## Reprodução

Ferramentas existentes em `caayu-portifolio/.audit-tools`, fora do site; não instalar dependências de runtime. Na raiz `github-pages`:

```powershell
git archive 65dd3a1 -o ../etapa04-before.tar
# Extrair em ../etapa04-before; iniciar em terminais separados:
node docs/evidence/etapa-04/tools/serve2.mjs ../etapa04-before 5121 100
node docs/evidence/etapa-04/tools/serve2.mjs . 5122 0
node docs/evidence/etapa-04/tools/serve2.mjs . 5124 100
node docs/evidence/etapa-04/tools/checks4.mjs
# Lighthouse: copiar lh-compare-sim.mjs para ../.audit-tools e executar:
node ../.audit-tools/lh-compare-sim.mjs docs/evidence/etapa-04 antes=http://localhost:5121/ depois=http://localhost:5124/
```

Neste ambiente Windows foi necessário executar Chrome e servidores fora do isolamento de rede para localhost funcionar. Scripts usam o Chrome instalado em `C:/Program Files/Google/Chrome/Application/chrome.exe`.

## Limites e pendências

Implementação e verificações técnicas concluídas; **Etapa 04 não integralmente validada**. Faltam trabalhos de 2026 ainda não contemplados e confirmação de possíveis experiências anteriores a abril de 2019. Revisão editorial final do proprietário pendente. Sem leitor de tela, Safari/Firefox, aparelho físico ou nova avaliação assistiva completa. Métricas de laboratório local; não são medições de produção. Menu móvel sem JS permanece a pendência anterior A11. Sem merge, publicação ou início da Etapa 05.
