# Expansão do inglês — registro separado

| Área | Observação e tratamento |
| --- | --- |
| Cabeçalho da home em 320 px | A primeira inspeção revelou sobreposição da marca com o seletor, embora a largura total da página não acusasse overflow. Tamanho local da marca/controles ajustado até 380 px; preservados os links e a composição do hero. A matriz final também verifica interseção entre caixas do cabeçalho. |
| Cabeçalhos dos estudos em 320 px | “Back to projects/portfolio” e seletor podem ocupar duas linhas no flex existente. `flex-wrap` evita compressão ou corte; idioma atual continua explícito. |
| Títulos e texto de leitura | Inglês pode mudar a quantidade de linhas, sobretudo em Cerne e VendaGuard. Mantidos os estilos editoriais e a largura de leitura; sem abreviar limitações para ganhar espaço. Nenhum overflow de página observado nos cinco tamanhos. |
| Bancada | “Circular cross sections” e “Shaded surface” usam o mesmo controle flexível. Não se reduziram alvos ou texto para simular a largura portuguesa. Rádios, sliders e normais continuam alcançáveis. |
| Diagramas | Rótulos ingleses curtos cabem nas coordenadas existentes; versões verticais preservadas. Geometria dos seis SVGs idêntica à base, testada separadamente dos rótulos. |
| Navegação sem JS | Em mobile, a navegação principal fica visível em linha adicional via media query `scripting: none`; seletor continua sendo HTML normal. |

As quebras e alturas de PT/EN não são forçadas a ser iguais: a paridade exigida é de informação, estrutura, IDs, código e funcionamento. Alterações de texto e posição do cabeçalho não são alegadas como preservação de pixels de toda a página. A igualdade de pixels foi medida especificamente nos canvases, com poses e modos fixos.
