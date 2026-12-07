# Etapa 04.1 — complementação de conteúdo

2026-12-07. Base: `72db9e63e28dc32b9f38090012c32f38382d98b1`, branch `feat/portfolio-v2`. Fonte: briefing fornecido pelo proprietário. Sem auditoria geral repetida.

## Alterações

Cinco destaques e sete registros compactos, total de 12 experiências. Cadmus 2026 abre o eixo de eventos/dados com régua amarela e a mesma composição de duas colunas existente. Fidúcia mantém a tipografia principal; Caixa/RD continuam em dupla; Accenture preserva a matéria multiplataforma. Nkey recebeu complemento posterior confirmado pelo proprietário: Python, RAG, prospecção de leads, chatbots e integrações com WhatsApp; cargo, período e remoto mantidos. Ver `nkey/` para a evidência pontual. Cadmus 2019–2020 e sobreposição entre os períodos de 2026 preservadas sem inferências.

Cargos e responsabilidades complementados conforme o briefing. Recorte abril de 2019–novembro de 2026, sempre como seleção. Pendências detalhadas em `CONTENT_PENDING.md`, sem placeholders ou avisos internos na interface. Tecnologias organizadas em interfaces, serviços/APIs, eventos/dados e jogos/gráficos; os exemplos do antigo bloco backend foram condensados para dar lugar a .NET/GraphQL e ao domínio Java/Spring Boot/Kafka/eventos. Grade 2×2 no desktop, uma coluna no mobile. Nenhuma dependência, imagem, fonte ou script de runtime adicionado.

## Testes e arquivos

- `screens/*-experiencia.png` e `*-tecnologias.png`: cinco tamanhos anteriores (1920×1080, 1440×900, 768×1024, 390×844, 320×568), DPR 1. Capturas após fontes carregadas; composição e legibilidade inspecionadas.
- `browser-checks.json`: cinco destaques, sete registros, 24 datas semânticas, dois vínculos Cadmus; tecnologias confirmadas; sem overflow global/nas duas seções e sem erros/avisos de console ou rede. Teclado passa do último link dos projetos ao contato com foco visível; menu móvel alcança a experiência; toro responde a setas/Home e Malha. Reduced motion aprovado.
- `screens/*-sem-js.png`: experiência sem JS em 1440 e 390 px; conteúdo das 12 experiências estático. `no-js-technologies.json`: quatro domínios e seis novos termos acessíveis sem JS nos mesmos tamanhos.
- `source-preservation.json`: HTML fora de experiência/tecnologias, scripts e assets inalterados (normalização LF/CRLF para texto). Topo e hero idênticos pixel a pixel nos cinco tamanhos. Cinco pranchas idênticas em quatro; em 768 px, 89 pixels de 3.741.696 variam por apenas 1/255 em um canal, com dimensões idênticas (rasterização residual). Sem mudança de geometria.
- Contraste Lighthouse aprovado; quatro categorias 100 em todas as execuções. `git diff --check` aprovado. Sem nova declaração de conformidade assistiva.

## Lighthouse

Mesmo método anterior: servidor local com gzip e 100 ms por resposta, Lighthouse 13.7.0, Chrome headless novo por execução, mobile padrão e desktop-config, throttling simulado; mediana de três antes/depois na mesma máquina/sessão.

| Perfil | LCP antes → depois | CLS antes → depois | Performance |
| --- | --- | --- | --- |
| Mobile | 976 → 977 ms | 0,018383 → 0,018383 | 100 → 100 |
| Desktop | 415 → 414 ms | 0,009747 → 0,009747 | 100 → 100 |

TBT 0. Transferência inicial: 269.002 → 269.342 bytes mobile; 354.378 → 354.715 bytes desktop. `lighthouse-compare.json`: resumo das 12 execuções. `lighthouse-depois-{mobile,desktop}.json`: relatórios completos das execuções com LCP mediano.

## Reprodução e limites

Usar `../tools/serve2.mjs` para servir o arquivo do commit de referência em `../etapa041-before` na porta 5121 (100 ms), checkout atual em 5122 (0 ms) e 5124 (100 ms), conforme o procedimento da Etapa 04. Executar `node docs/evidence/etapa-04/refino-conteudo/tools/checks41.mjs`. Para Lighthouse: `node ../.audit-tools/lh-compare-sim.mjs docs/evidence/etapa-04/refino-conteudo antes=http://localhost:5121/ depois=http://localhost:5124/`. Ferramentas de desenvolvimento existentes fora do site, sem novas dependências. Neste ambiente, Chrome/servidores precisam de acesso local fora do isolamento de rede.

Validação de conteúdo ainda parcial: existência/dados de experiências anteriores a abril de 2019. Responsabilidades e tecnologias da Nkey complementadas. A seleção não representa histórico completo. Sem leitor de tela, Safari/Firefox ou aparelho físico. Métricas locais, não produção. Nenhuma alteração na main, publicação ou início da Etapa 05.

### Complemento Nkey

Alteração textual posterior à medição Lighthouse acima (commit `3a93613`): Python, RAG, prospecção de leads, chatbots e integrações com WhatsApp. Validação pontual de quebra de texto, overflow e presença sem JS nos cinco viewports; sem repetição da auditoria ou do Lighthouse por esta edição de um parágrafo. Capturas e resultados em `nkey/`.
