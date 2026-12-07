# Direção de design — identidade preservada

Este documento registra princípios para etapas futuras; nenhuma proposta foi implementada na etapa 01. Referência visual: [capturas atuais](AUDIT.md#auditoria-visual).

## Núcleo existente

Neo-brutalismo editorial com estética retrofuturista: tipografia condensada, contraste de escala, linhas finas, recortes secos, retículas e marcas de registro. A combinação de código, impressão e geometria é parte da assinatura profissional.

| Papel | Token atual | Uso a preservar |
| --- | --- | --- |
| Preto | `#10110f` | Base, texto sobre papel/lima e estrutura. |
| Papel | `#eceadd` | Área editorial dos projetos. |
| Branco | `#f4f1e7` | Texto principal sobre preto. |
| Verde-lima | `#c5fa36` | Nome, ação principal, navegação técnica e contato. |
| Magenta | `#ff338e` | Toro, pontuação e acentos; variantes escuras no papel para contraste. |
| Amarelo | `#f5db36` | Sinalização gráfica e distinção de projetos. |
| Secundário | `#c2c2b7` | Texto de apoio sobre fundo escuro. |

- Barlow Condensed, itálico 900: títulos, nome e marca; manter impacto com textos curtos.
- Space Grotesk: leitura, explicações, navegação e ações.
- IBM Plex Mono: metadados, tecnologias e controles técnicos.
- Fallbacks métricos (`Caayu * Fallback`, Arial/Courier New com `size-adjust`) só existem durante o carregamento para manter as quebras de linha; não fazem parte da identidade e não devem ser usados como fonte de design.
- Visualizador toroidal procedural 2:3: peça autoral interativa, com modos Retícula/Malha, teclado, toque e imagem fallback.
- Impressão: desalinhamento intencional, retícula, barras de sinal, hachuras, marcas de registro e cores chapadas. Ornamentos não devem disputar a leitura de evidências técnicas.

## Evolução editorial desejada

Conectar a voz profissional web ao trabalho independente em gráficos e jogos. A senioridade deve aparecer em decisões, responsabilidades e resultados confirmados. Preservar a energia do cartaz e acrescentar profundidade de leitura por composição e conteúdo.

Projetos precisam permitir comparação e distinguir maturidade: engine, jogo executável, laboratório, protótipo gráfico e base visual de produto. Capturas devem mostrar o que existe e oferecer detalhe legível, além da capa estilizada. Não assumir que todos precisam do mesmo CTA ou da mesma narrativa.

Experiência precisa de evidências concretas, sem transformar todo o site numa listagem de tecnologias. Textos longos devem usar Space Grotesk e largura confortável; display e mono mantêm suas funções atuais. Manter alternância preto/papel/lima como orientação entre seções.

## Guardrails para a Etapa 02

Trabalhar apenas hero e posicionamento quando autorizado. Manter nome, as três famílias, paleta e geometria; revisar a relação entre cargo, proposta profissional, resumo e CTA. Testar a hierarquia nos cinco tamanhos antes de expandir conteúdo. A primeira dobra mobile deve ser avaliada pelo acesso à mensagem e à ação, sem impor que toda a página caiba nela.

Não adotar template SaaS genérico, gradientes decorativos, cartões arredondados uniformes, bibliotecas de animação ou framework como resposta automática à auditoria. Não remover o toro por uma hipótese de performance: a baseline não demonstra gargalo contínuo nele.

## Qualidade a verificar em cada mudança

Hierarquia de headings, foco, nomes acessíveis, contraste por estado, toque e reduced motion; ausência de overflow em 320 px; estabilidade durante carregamento das fontes; projetos e contato alcançáveis por teclado. Capturas após fontes carregarem ajudam a revisar composição, mas não revelam o CLS de carregamento — repetir medição quando a mudança afetar geometria/fontes.
