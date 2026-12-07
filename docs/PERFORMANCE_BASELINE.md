# Baseline de performance — Etapa 01

## Ambiente e método

URL real: https://caayu.github.io/portfolio/ . Fonte identificada: `4bb04544e8055a5908a89112160f041d100664b9`; os quatro arquivos principais foram comparados por SHA-256 com os publicados. Nenhuma versão nova foi publicada.

- Data: 2026-12-07, America/Sao_Paulo. Mobile às 12:26:15; desktop às 12:26:58 (horários UTC completos nos JSON).
- Windows_NT 10.0.26300 x64; Node 24.12.0; Lighthouse 13.7.0; Chrome headless 158.0.8127.108, `--disable-gpu`; axe-core 4.14.1.
- Navegação pública HTTPS; processo Chrome novo por execução e reset de armazenamento padrão do Lighthouse. Rede do host não controlada; throttling simulado.
- Mobile: 412×823, DPR 1,75, RTT 150 ms, throughput 1638,4 Kbps, CPU ×4 (demais parâmetros nos JSON).
- Desktop: configuração desktop explícita, 1350×940, DPR 1, RTT 40 ms, throughput 10240 Kbps, CPU ×1.
- Uma execução válida por perfil, sem mediana. Uma tentativa rotulada desktop manteve configuração mobile; foi descartada e substituída após verificar `configSettings.formFactor`. Os artefatos desktop finais usam `desktop`.

## Resultados reais

| Métrica | Mobile | Desktop |
| --- | ---: | ---: |
| Performance | 94 | 95 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 1.037,28 ms | 244,04 ms |
| CLS | 0,148583 | 0,139245 |
| TBT | 8,5 ms | 0 ms |
| FCP | 1.037,28 ms | 244,04 ms |
| Speed Index | 1.037,28 ms | 244,04 ms |
| Recursos transferidos (`total-byte-weight`) | 328.677 bytes (320,97 KiB) | 328.638 bytes (320,94 KiB) |

TBT acima usa o valor numérico bruto; a interface Lighthouse arredonda 8,5 ms para 10 ms. O peso é o total registrado pela auditoria de navegação, não o tamanho em disco, nem todo recurso possível após abrir modais ou jogar a demo. Os dois perfis registraram 14 requisições; imagens lazy fora da área visível também foram buscadas nessa coleta.

As três fontes somam 177.918 bytes transferidos no mobile (~173,75 KiB, ~54% da carga). Em disco são 385.972 bytes; os assets completos somam 649.504 bytes, incluindo licenças e imagem social não necessariamente carregadas na navegação. Não confundir peso de repositório, tamanho descomprimido e tráfego.

## Achados relevantes

- A estabilidade visual é o principal problema medido: o maior deslocamento mobile foi 0,147205, associado à figura `.mesh-study`, com `poster.ttf` indicado como causa pelo Lighthouse. Há contribuição menor da seção de projetos e de `mono.ttf`.
- `unsized-images` aponta a imagem do Cerne. Isso é uma oportunidade real, mas não demonstra que ela cause a maior parcela do CLS.
- Auditoria de nome acessível versus texto visível falha nos cinco botões de projetos, apesar de Accessibility 100. Ver detalhes no relatório; escore agregado não equivale a ausência de barreiras.
- Cache, cadeia de descoberta CSS/fontes e entrega de imagens aparecem como oportunidades. Poupanças estimadas pelo Lighthouse não são ganhos comprovados; não foram implementadas.
- TBT baixo não indica necessidade atual de reescrever o visualizador. Não se mediu custo sustentado durante arraste nem consumo em aparelho físico.

## Evidências e reprodução

- [Resumo de ambiente, configurações e métricas](evidence/lighthouse-summary.json).
- Mobile: [HTML](evidence/lighthouse-mobile.html) e [JSON](evidence/lighthouse-mobile.json).
- Desktop: [HTML](evidence/lighthouse-desktop.html) e [JSON](evidence/lighthouse-desktop.json).
- Navegador, hashes, recursos e interações: [browser-audit.json](evidence/browser-audit.json).
- [Scripts e instruções](evidence/tools/README.md).

## Limitações

Métricas de laboratório de uma amostra por perfil, sujeitas à rede/CDN, hardware e cache intermediário. Não são dados de campo, CrUX ou garantia de Core Web Vitals para todos os usuários. As capturas solicitadas usam outros viewports e DPR 1; não misturar esses tamanhos com os presets Lighthouse. Nenhum aparelho físico, Safari/Firefox ou leitor de tela foi medido.

Lighthouse sem avisos de execução nos dois relatórios finais. Não se mediu INP em uso real. Nota SEO 100 valida apenas as verificações automatizadas, não ranking ou indexação dos projetos. Notas A11y/Best Practices 100 também têm escopo limitado. Futuras comparações devem repetir versões, flags, perfis e cenário e, para decisões de performance, usar várias amostras e mediana.
