# Matemática — Etapa 09

Fonte auditada antes da extração: `072e95c8d0ce6692caaccac0961354d51a3c36fd:malha.js`. Implementação compartilhada final: `malha-core.js`. Os ajustes estéticos foram mantidos.

## Curva e superfície

Para t em [0, 2π), R(t) = 1,42 + 0,57 cos(3t) e C(t) = (R cos(2t), R sin(2t), 0,78 sin(3t)). Duas voltas angulares e três oscilações radiais/verticais, frequências coprimas, período completo 2π. A deformação vertical é intencional. Não foi trocada por uma equação convencional diferente.

- tᵢ = 2πi/N; θⱼ = 2πj/M. N=96, M=18 na home; r=0,44.
- T = normalize(C(t+0,001) − C(t)). Diferença para a frente: erro direcional de primeira ordem em ε, sem divisão por ε porque a normalização elimina o fator positivo. Amostras uniformes em t, não em arco.
- U = normalize(T × Z), Z=(0,0,1); V=T × U. Referencial ortonormal auxiliar, **não Frenet–Serret**, nem transporte paralelo. O produto com Z seria instável se T ficasse quase vertical; isso não ocorre na curva fixada. A componente angular horizontal contém 2R e R≥0,85. O teste amostra 960 posições e exige margem |T×Z|>0,5.
- P(t,θ)=C(t)+0,44[U cos θ+V sin θ]. |P−C|≈0,44; precisão Float64 JavaScript. A seção poligonal aproxima o círculo e a tangente é aproximada; não reivindicar superfície analítica exata entre vértices.
- Índice iM+j. Face [(i,j), (i+1,j), (i+1,j+1), (i,j+1)], incrementos módulo N/M. 1.728 vértices, 1.728 quadriláteros e 3.456 arestas, duas incidências opostas por aresta; V−E+F=0. Fechamento topológico sem duplicar vértices de costura. Não prova ausência de auto-interseção para qualquer curva/raio.
- O referencial é periódico. Não há singularidade/seam flip nos parâmetros atuais; as faces têm winding para dentro. Não foi invertido porque a iluminação trata ambos os lados. Quads não são obrigatoriamente planares; a normal local usa AB e AD, não a média das quatro normais de triângulos.

## Transformações e convenções

Coordenadas de objeto cartesianas de mão direita. Yaw ψ em Y, depois pitch φ em X:

```text
a = x cos ψ + z sin ψ
b = z cos ψ − x sin ψ
c = y cos φ − b sin φ
d = y sin φ + b cos φ
xs = 325 + 68(0,98a + 0,20c)
ys = 209 + 68(0,98c − 0,20a)
zs = d
```

Orientação inicial ψ=−0,34, φ=0,65 radianos. X de tela cresce à direita, Y para baixo, sem inversão adicional de Y. Projeção **ortográfica**, sem divisão por d. A matriz plana equivale a rotação de −atan(0,20/0,98)≈−11,53° e escala √(0,98²+0,20²)=√1,0004≈1,0002. Não é rotação perfeitamente unitária; arredondamento visual preservado. Yaw/pitch preservam norma; no teste a transformação plana é compensada antes da comparação estrita.

## Visibilidade e intensidade

Ordenar por soma dos quatro d é equivalente à média. Profundidade crescente: faces com d maior pintadas por último. Painter's Algorithm não resolve ciclos, interseções ou profundidade por pixel como depth buffer. Sem backface culling; preenchimento preto oculta faces no modo Malha.

A normal normalizada usa (B−A)×(D−A), com diferenças xs/ys divididas por 68 e zs mantido. Portanto inclui a rotação/escala residual plana e a convenção Y de tela. Não é uma normal de objeto com transformação inversa transposta de uma matriz genérica.

```text
s = nz < 0 ? −1 : 1
I = round(255 × min(0,98, max(0,08,
    0,32 + s(−0,30nx − 0,56ny + 0,48nz))))
```

Luz não unitária (norma ≈0,796), termo constante e virada por sinal de nz, dois lados. Inteiros I∈[20,250]. Diferente de Lambert convencional max(0,n·l). Descontinuidade potencial em nz=0 decorrente do ajuste de dois lados, não suavizada artificialmente. Não existem sombras projetadas, PBR ou ray tracing.

## Retícula e composição

Canvas 620×430; região [145,29,360,360], 129.600 pixels/518.400 bytes RGBA. Alfa preservado; transparente é pulado. q=canal vermelho/255 (cinza inicial). Para pixel local (x,y): linha=floor(y/5), dx=((x+(linha mod 2)×2,5) mod 5)−2,5, dy=(y mod 5)−2,5. Claro se dx²+dy²<12,4q. A área ideal cresce com q, raio com √q; células discretas e clipping limitam a proporcionalidade. Não é média por célula, nem textura em coordenadas de superfície.

Claro RGB=(255,38,131), ou (255,102,165) se q>0,84; escuro RGB=(37+round(36q),9,28). `getImageData` → laço por pixel → `putImageData`. Marcas e arcos fixos em camada própria; composição copia cinco faixas com deslocamentos −13,+12,−8,+14,−9 e acrescenta dois traços. Desalinhamento artístico estático.

## Testes reproduzíveis

`node --test github-pages/docs/evidence/etapa-09/tools/math.test.mjs` a partir do diretório pai. Nove testes: equação e periodicidade; normalização, ortogonalidade, estabilidade e comparação com derivada analítica; cinco tesselações (96×18 e extremos 24/144 × 6/30); rotações; periodicidade do referencial. Asserções internas verificam contagens, índices inteiros válidos, fechamento/oposição de arestas, Euler, winding, vetores não degenerados, NaN/Infinity, raio e determinismo.

Tolerâncias: 1e−10 para normas/equação/raio, 1e−9 para comprimento compensado e costura; erro direcional da diferença finita <0,003; diferença de comprimento sem compensar o plano <0,0005; área vetorial da face >1e−5. Determinismo compara duas construções na mesma implementação/runtime, não exige identidade binária entre motores JS. Resultado: 9/9 PASS; log em `math-tests.txt`.
