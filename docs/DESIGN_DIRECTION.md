# Direção de design — identidade preservada

## Hero Reimagined — prancha "Pilha" (Etapa 11.1)

Candidato aguardando aprovação artística do proprietário. Vale para o hero das duas homes; as demais seções, os estudos e o laboratório seguem as direções registradas abaixo.

- Ideia: a assinatura "Da interface ao hardware" vira a própria figura. Uma torre axonométrica de quatro estratos — interface, serviços, dados, computação — lida de cima para baixo, atravessada por um condutor lima. O objeto é uma metáfora esculpida, não um diagrama de arquitetura nem hardware literal.
- Composição editorial: o nome é o título da capa, em dois andares, e fica uma camada atrás da escultura; em repouso os dois se tocam e, quando um estrato gira ou a torre se fecha, ela passa na frente das letras. Tudo no palco é medido em unidades do corpo do nome (`--mast`), para que nome, torre e chamadas mantenham a mesma relação em qualquer largura. Chamadas 01–04 à direita, ligadas aos estratos por fios de 1 px desenhados no próprio canvas. Marcas de corte nos cantos; título da figura no alto, controles discretos no pé.
- Hierarquia de cor: preto domina; lima é a cor do nome, da ação principal e do condutor; cada estrato tem um único acento (branco quente → lima → amarelo → magenta, do mais próximo da pessoa ao mais próximo da máquina); magenta fora da torre aparece só no ponto final do nome e na régua da assinatura. Sem gradientes, brilho, vidro ou partículas.
- Desenho "duas chapas": cor chapada + retícula de pontos ancorada na face do objeto (gira com ele, não desliza na tela), com antialiasing analítico e limite de banda; contorno de largura constante em pixels; nenhuma linha abaixo de ~1,2 px do dispositivo. A retícula só entra nas sombras das peças claras e nas luzes das peças escuras.
- Personalidade por estrato: Interface é uma janela em pé com grade de layout, cartões e um cartão lima destacado; Serviços é um barramento em anel com módulos heterogêneos e uma gaiola aberta; Dados é uma bandeja com racks de lâminas, pilha de discos e régua de índice; Computação é o substrato com pinos, aletas e a matriz de células que disparam.
- Movimento com sentido: o ciclo de requisição (11,5 s) desce da interface à computação e a resposta sobe de volta. Cada estrato acorda quando a requisição chega (onda de atividade, quarto de volta com mola), um pulso percorre o condutor e a legenda correspondente acende; quando chega à computação, o ponto final do nome pulsa uma vez. Nada gira sem motivo: a deriva de câmera é lenta e limitada.
- Entrada (≈ 2,3 s, sem bloquear leitura nem links): o nome sobe com a chapa magenta fora de registro e acerta em três passos; o núcleo condensa peça a peça, base primeiro, fica um instante montado e então abre; as chamadas e os fios entram por último. Só opacidade, transform, clip e sombra de texto.
- Interação sem painel: arrastar gira (com inércia e retorno à pose), tocar/clicar alterna montado/explodido, apontar para um estrato ou para sua legenda o isola, e três alternâncias de texto (Explodido, Malha, Movimento) cobrem os estados. Cada gesto tem equivalente por teclado.
- Mobile e tablet têm composição própria: a torre corre ao lado do texto, vaza pela margem direita e as chamadas viram uma legenda em grade; não é a prancha desktop reduzida.
- Tecnologia: WebGL2 com renderizador e shaders próprios, sem biblioteca, apenas no hero. A restrição a Canvas 2D e a regra de bitmap fixo da Etapa 09 continuam valendo para o laboratório toroidal, que não foi tocado. A resolução do hero acompanha a caixa real em pixels do dispositivo, com orçamento de pixels e regulador.
- Degradação: sem JavaScript, sem WebGL2 ou com WebGL só por software, a mesma figura aparece como imagem estática gerada pelo próprio renderizador; com movimento reduzido, um quadro estático interativo sem laço contínuo. O layout é idêntico nos três casos.
- Estilos isolados em hero/hero.css, carregado só pelas homes; do style.css compartilhado saíram apenas as regras do hero anterior.
- Justificativa da escolha entre três estudos, capturas, sequências e medições: [evidence/hero-reimagined](evidence/hero-reimagined/README.md).

## Internacionalização — Etapa 10

- Preservar identidade, composição do hero, paleta, fontes, ritmo e diagramas dos estudos. Inglês natural pode mudar quebras e alturas; não reduzir conteúdo técnico para imitar a quantidade de linhas portuguesa.
- Seletor discreto PT/EN com idioma atual sublinhado/lima, links reais e foco existente. Cabeçalho flexível nos estudos; ajuste local da marca/controles até 380 px evita sobreposição. Navegação mobile sem JS fica visível em linha adicional.
- Recursos compartilhados, incluindo SVGs com uma geometria e rótulos PT/EN via fragmento #en. Capturas originais preservadas, legendas e alt localizados; não reconstruir screenshots.
- Mesmos IDs e estrutura nos pares; validar cinco tamanhos e scripting ligado/desligado. Ver evidence/etapa-10/TEXT_EXPANSION.md, glossário e arquitetura para manutenção.

## Nó toroidal — laboratório de computação gráfica (Etapa 09)

- (Desde a Etapa 11.1 este item descreve o laboratório; o hero das homes tem direção própria, acima.) Preservar a matriz visual do visualizador: canvas620×430, centro(325,209), orientação inicial, paleta, retícula5px, marcas e faixas fora de registro. Link discreto Como funciona e reset ficam sob a legenda, sem alterar a caixa do hero ou o canvas.
- O estudo em lab/toroidal-knot reutiliza case-study.css intacto e as três fontes. Abertura preta/lima, bancada em preto, seis capítulos em papel e fechamento de arquitetura em preto. Texto de leitura e equações nativas, sem rasterizar conteúdo matemático.
- Cinco estágios: curva, seções, malha, cinza iluminado e retícula. A mesma geometria/projeção do hero; callbacks e controles específicos só no laboratório. Normais amarelas selecionadas nos modos Malha/Superfície, com representação e limites explicados.
- Diagramas SVG estáticos mostram sinais periódicos, referencial e costura, além da comparação cinza/máscara/magenta. Versões verticais para320–600px evitam reduzir rótulos desktop até ficarem ilegíveis. Conteúdo e diagramas permanecem sem JS; imagem original é o fallback.
- Bitmap fixo nos DPR1/2/3: não aumentar a resolução nem a densidade da retícula automaticamente. Nitidez geométrica e escala de impressão têm objetivos diferentes. Rolagem vertical mobile preservada por pan-y; setas/Home e reset cobrem a rotação por teclado.
- Equações, winding para dentro, iluminação de dois lados e arredondamento da rotação plana são documentados conforme a implementação. Não corrigir esses ajustes artísticos apenas para aproximar um modelo convencional.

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

## Projetos — caderno de pranchas (Etapa 03)

Três abordagens foram consideradas antes de implementar:

| Abordagem | Ideia | Por que não / por que sim |
| --- | --- | --- |
| Série de cartazes | Cinco cartazes de página inteira, cada um com sua cor chapada. | Descartada: cinco blocos de mesmo peso apagam a hierarquia, competem com o hero e viram cards grandes. |
| Sumário tipográfico | Só um índice de revista, com miniaturas pequenas. | Descartada como estrutura principal: ótima para comparar, fraca para mostrar as capturas reais. Sobrevive como índice no topo da seção. |
| **Caderno de pranchas** | Catálogo técnico impresso: pranchas numeradas, cada uma com formato decidido pelo conteúdo. | **Escolhida**: dá hierarquia por escala e formato, trata capturas como figuras e deixa a maturidade de cada projeto visível. |

Regras da composição:

- **Ordem e peso seguem a maturidade**: uma matéria principal (AGI Engine), duas matérias (Fazendinha, Cerne) e duas notas lado a lado (Material Studio, VendaGuard). Nunca cinco blocos iguais.
- **01 AGI Engine**: título de ponta a ponta da prancha, apoiado sobre a captura; ficha técnica em mono na coluna lateral. É a maior tipografia abaixo do hero.
- **02 Fazendinha**: coluna estreita de legenda e captura em escala inteira (2× a partir de ~1440 px, `image-rendering: pixelated`). “Jogar no navegador” é o único botão preto e lima da seção e vem logo após a primeira frase.
- **03 Cerne**: página de publicação técnica. Captura inteira, sem recorte nem rotação, em tamanho nativo no desktop, com marcas de corte, legenda na margem e o roteiro do laboratório como nota lateral.
- **04/05**: protótipo sobre papel e, para o VendaGuard, um bloco de tinta preta. A imagem principal é um detalhe real da galeria de componentes (botões em variantes e estados), em escala legível; a marca vira o cabeçalho da folha, sobre malha de construção. Legenda e texto dizem que é um design system, sem telas de monitoramento.
- **Marcas de prancha**: número em etiqueta recortada, categoria em mono, fio e marca de registro. Blocos de retícula deslocados (lima na engine, amarelo no jogo) simulam impressão fora de registro; no mobile viram uma tarja sob a imagem que sangra até as bordas.
- **Títulos em `cqi`**: cada prancha é um contêiner; o título escala com a largura da prancha em vez de quebrar. Sem suporte a container queries, o título cai para 4rem.
- **Sem**: modais, carrossel, animações de entrada, sombras, cantos arredondados, selos. O hover só inverte tinta e papel.
- **Links**: o nome do repositório (`Caayu/…`) é o texto visível do link de código, o que o torna único e verificável. Cores de texto sobre papel usam o magenta escuro `#bd1756`.

Ao acrescentar um projeto, decidir primeiro o seu peso (principal, matéria ou nota) e só então o formato; não clonar uma prancha existente.

## Guardrails para a Etapa 02

Trabalhar apenas hero e posicionamento quando autorizado. Manter nome, as três famílias, paleta e geometria; revisar a relação entre cargo, proposta profissional, resumo e CTA. Testar a hierarquia nos cinco tamanhos antes de expandir conteúdo. A primeira dobra mobile deve ser avaliada pelo acesso à mensagem e à ação, sem impor que toda a página caiba nela.

Não adotar template SaaS genérico, gradientes decorativos, cartões arredondados uniformes, bibliotecas de animação ou framework como resposta automática à auditoria. Não remover o toro por uma hipótese de performance: a baseline não demonstra gargalo contínuo nele.

## Qualidade a verificar em cada mudança

Hierarquia de headings, foco, nomes acessíveis, contraste por estado, toque e reduced motion; ausência de overflow em 320 px; estabilidade durante carregamento das fontes; projetos e contato alcançáveis por teclado. Capturas após fontes carregarem ajudam a revisar composição, mas não revelam o CLS de carregamento — repetir medição quando a mudança afetar geometria/fontes.

## Estudos de caso — publicação de engenharia (Etapa 05)

AGI Engine inaugura uma linguagem reutilizável em `case-study.css`; não foram implementados os demais estudos. A home ganha somente um link lima destacado na prancha existente, preservando o GitHub direto.

- **Conceito:** “Anatomia de um quadro”. Abertura em preto/lima, fotografia técnica real de capa, índice de nove capítulos e corpo em papel; a seção de performance volta ao preto para separar custo medido de explicação de implementação.
- **Composição:** texto de leitura em Space Grotesk, títulos condensados em Barlow e metadados mono. Alternância de colunas desiguais, diagrama de responsabilidades, sequência de gravação/submissão, captura de colisores, gráfico de benchmarks e laboratório de juntas. Três decisões numeradas substituem uma coleção de cards idênticos.
- **Diagramas:** HTML/CSS estáticos e responsivos, sem biblioteca ou JS; ordem visual acompanha a ordem de leitura. Arquitetura deixa explícito que os módulos são responsabilidades de uma biblioteca estática. Pipeline distingue gravação CPU, estado dos recursos e submissão/fence. Nomes correspondem ao código fixado.
- **Dados:** barras lineares com origem zero e escala própria por par, legenda textual, valores absolutos e aviso de que os comprimentos entre linhas não comparam tempos absolutos. Fonte é `reference.csv` da v0.4, com protocolo adjacente. Destaques PERF-01 conservam versão e escopo da rota curta.
- **Imagens:** originais reais 1600×900 e 960×540, reencodados em WebP q0,86, sem recortes; versões 800/1600 para as maiores, `srcset/sizes`, dimensões e lazy fora da capa. Legendas dizem versão e situação; original acessível por link. Não gerar uma imagem fictícia de engine.
- **Leitura móvel:** sem índice dependente de menu/JS; diagramas passam de 3 para 2 e 1 coluna. A tabela de validação vira registros rotulados até 480 px, preservando o conteúdo e evitando scroll lateral em 320 px.
- **Estabilidade:** “AGI / ENGINE” tem quebra explícita até 480 px, para que a fonte fallback e Barlow reservem duas linhas; capa com proporção 16:9. O CLS mobile caiu de 0,075953 para 0,006566 na mediana, sem preload ou JavaScript.
- **Alternativas:** descartada uma cópia visual do README (não sustenta a hierarquia editorial nem resolve a divergência de versões); descartado um conjunto de cards uniformes (perde relações entre pipeline, decisão e evidência). A publicação adota figura → explicação → fonte como ritmo de leitura.

Paleta e fontes originais, HTML/CSS nativos, conteúdo completo sem JavaScript e nenhuma dependência nova de runtime. A identidade do hero e as demais pranchas continuam preservadas.

## Vale Verde — caderno de criação (Etapa 06)

- Reutiliza case-study.css sem alterá-lo. As extensões locais em projects/vale-verde/vale-verde.css atendem a necessidades do conteúdo: escala inteira do framebuffer, comparação entre renderizadores, fluxo de gameplay e demonstração.
- Mantém preto/papel, Barlow, Space Grotesk e metadados mono. Amarelo da prancha passa ao título e à régua da capa; verde escuro marca o corpo, o fluxo de receita usa papel verde e a matéria de arte usa papel quente. Isso distingue criação de jogos da publicação de engenharia da AGI.
- Abertura com captura real 480×270, até 2× em telas largas, sem cortes; 1× quando cabe no intervalo intermediário. Em telas estreitas a redução fracionada é inevitável: image-rendering pixelated preserva bordas. O original continua acessível.
- Ritmo: gameplay amplo → estado do projeto → arquitetura → receita sistêmica → comparação 2D/HD-2D → inverno → save → decisões → custo/compatibilidade → interior jogável → limites/autoria.
- Diagrama de arquitetura descreve a main real: exports C, Game e rasterizador, depois Canvas/HUD/Web Audio. O HD-2D aparece como evolução separada. Fluxo da omelete liga animais, NPC, ingredientes, XP, energia e ferramenta. Persistência distingue serialização Rust, índice JS, armazenamento e retomada.
- Capturas HD-2D são históricas e rotuladas, sem alegar que mostram todo upgrade atual. Nenhuma imagem gerada. O jogo e vídeos não são carregados automaticamente.
- A home recebe somente um CTA na prancha Fazendinha; Jogar, GitHub, imagem e identidade preservados. Hero, histórico profissional e estudo da AGI não são redesenhados.
- Texto completo e índice em HTML, sem JavaScript. As mesmas regras de foco e tabela responsiva da Etapa 05 são reaproveitadas. Métricas da publicação são separadas dos registros históricos de desempenho do jogo.

## Cerne — caderno de investigação computacional (Etapa 07)

- Reutiliza case-study.css intacto. Extensões locais em projects/cerne/cerne.css: papel verde discreto, retícula de caderno apenas nos diagramas, verde escuro de anotação e régua lima. Fontes, preto/papel e linguagem Caayu preservados.
- Ritmo editorial: questão educacional → lugares de execução → evidências de aprendizagem → três experimentos → toolchain → sessão GDB → método de benchmark → decisões → limites/autoria. O conteúdo científico organiza a composição, sem dashboard de métricas nem réplica interativa do produto.
- Quatro diagramas HTML/CSS: arquitetura com fronteiras navegador/host/container/rede; evidências independentes e ciclo de revisão; compilação/linking/execução/relatório; controle e observação do GDB. Ordem de leitura linear e responsiva, sem biblioteca ou JavaScript.
- Gráfico estático com dados reais de um único ensaio Ryzen: barras com zero e escala comum, valores e intervalos também em texto/tabela. Não comparar com os números Apple da screenshot histórica adjacente. Modelos didáticos e hipóteses recebem rótulo próprio.
- Cinco capturas originais WebP de fases anteriores, sem recorte/reencodificação, e um detalhe real do debugger para ampliação. Legendas registram versão e contexto. Não foram criadas imagens artificiais ou dados cenográficos. Tela pequena oferece acesso ao original para leitura em zoom.
- Home recebe CTA na prancha existente. position:relative apenas na cerne-aside resolve a legenda posicionada que interceptava cliques no desktop, sem mudança de tamanho ou CSS compartilhado. GitHub direto preservado; nenhuma demo pública criada.
- Hero, histórico profissional, AGI Engine e Vale Verde preservados. Navegação e conteúdo estáticos; animações e dependências novas não foram introduzidas. Lighthouse do portfólio é evidência separada da validação histórica do Cerne.

## Material Studio e VendaGuard — duas publicações proporcionais (Etapa 08)

- Cada estudo tem seis capítulos com conteúdo estático e reaproveita case-study.css, sem alterar o arquivo. Extensões locais somente em material-studio.css e vendaguard.css. As três famílias, preto/papel/lima, índice, legendas, decisões e referências continuam pertencendo à linguagem editorial Caayu.
- Material Studio: publicação de materiais e matemática. Papel quente e acento de anotação terroso; captura real S01, arquitetura do desktop separada do frontend web e sequência do pipeline. Uma folha de contato apresenta seis PNGs reais de calibração, com constantes e codificação, sem fabricar texturas. Núcleo, host e provedor têm fronteiras explícitas. Precisão de exportação e limitação do preview são tratadas juntas.
- VendaGuard: publicação de engenharia frontend e qualidade. Anotações em violeta escuro no papel; identidade Fluxo protegido aparece dentro das capturas reais da v0.3.1. O estudo mostra o design system e as composições com dados demonstrativos; não constrói um dashboard fictício. Recorte da galeria facilita ler estados, com imagem integral acessível por link.
- Diagramas HTML/CSS seguem a leitura linear: arquitetura Material Studio, fluxo de mapas e monorepo do VendaGuard. Não existe um diagrama de sistema operacional de monitoramento. Infraestrutura disponível, código executado e responsabilidades futuras ficam explicitamente separados.
- Desempenho do VendaGuard usa barras estáticas com escala comum de zero a 1248 ms, valores escritos e tabela de medianas; gráfico e tabela preservam os números históricos, sem medição nova do produto. O outlier da composição e o noindex intencional também estão registrados.
- Home recebe somente dois CTAs nas pranchas existentes. Capturas aprovadas, GitHub direto, hero, visualizador, histórico e relatos anteriores ficam preservados. O CTA sobre a prancha escura tem cor de texto local para manter contraste; não houve alteração no CSS compartilhado nem redesenho da home.
- Capturas, fórmulas e métricas servem à explicação, sem elementos decorativos simulando funcionalidades. PNG de height original permanece 16 bits; originais de capturas e imagens integrais podem ser ampliados. Proveniência e transformações em evidence/etapa-08/images.json.
- Conteúdo e navegação independem de JS. Validação atual do portfólio e validação histórica dos projetos são registros distintos. LCP mobile do Cerne (1881 ms, Etapa 07) foi reservado à Etapa 13, sem refazer o estudo.
