# Etapa 11 - currículos e contato

2026-12-08, America/Sao_Paulo. Base `855e51c70fce67daea04c0d9e11c1b9f7a07c0b2`, branch `feat/portfolio-v2`. Conclusão técnica; currículos candidatos aguardam aprovação editorial. Sem merge/publicação ou Etapa 12.

## Currículos

- [PT-BR](../../../assets/cv/caio-henrique-pt-br.pdf) e [EN-US](../../../assets/cv/caio-henrique-en-us.pdf): duas páginas A4 cada, texto selecionável, uma coluna, seis links clicáveis por idioma.
- [Fonte editável e reprodução](../../cv/README.md): JSON + Python/ReportLab, sem dependência no runtime do site. [Revisão editorial, fontes e pendências](CV_CONTENT_REVIEW.md).
- [Validação PDF](pdf-validation.json): pypdf e pdfplumber coincidem em conteúdo e ordem de leitura; empresas/cargos/datas/responsabilidades preservados, sem placeholders, cortes ou imagens. Geração repetida byte a byte. Quatro páginas renderizadas por Poppler e inspecionadas: [PT1](cv-pt-br-1.png), [PT2](cv-pt-br-2.png), [EN1](cv-en-us-1.png), [EN2](cv-en-us-2.png).
- Texto extraído: [PT](cv-pt-br-text.txt) e [EN](cv-en-us-text.txt). Não constitui certificação ATS universal ou PDF/UA; sem teste em ATS comercial/leitor de tela.

## Homes e contato

Downloads PT/EN e GitHub no contato das duas homes; e-mail/mailto/cópia consistentes com `henrycay@outlook.com`. Botão de cópia habilitado como melhoria progressiva; sem JS, downloads e contato permanecem funcionais. Nenhum LinkedIn não confirmado adicionado, mensagem real enviada ou recebimento alegado.

[checks.json](checks.json): 20 casos (duas homes × cinco viewports × JS ligado/desligado), oito downloads por teclado verificados por bytes, quatro cenários de Clipboard API simulada (sucesso/permissão negada e seleção), 41 links locais HTTP 200. Sem overflow, sobreposição dos controles, erros/avisos ou recursos/imagens com falha. Tab, Enter e foco visível aprovados. Capturas em [screens](screens/), com dez inspeções visuais com JS e amostras sem JS.

917 arquivos existentes preservados fora dos sete permitidos, incluindo as outras 12 páginas. Texto normalizado somente para LF/CRLF; binários idênticos. Conteúdo das homes anterior ao contato idêntico, exceto versão do módulo. Hero e renderizador preservados. CSS acrescentado somente para o contato, sem framework novo.

## Lighthouse das homes

Medição final: 12 execuções, três por idioma/perfil, Chrome limpo, defaults Lighthouse mobile/desktop, throttling simulado, gzip e 100 ms por resposta. Método da Etapa 09 reutilizado, sem repetir as 84 execuções da Etapa 10. Dados completos: [lighthouse-compare.json](lighthouse/lighthouse-compare.json) e 12 relatórios JSON adjacentes.

| Home / perfil | Performance | Acessibilidade | Boas práticas | SEO | CLS mediano | LCP mediano | TBT mediano |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PT / mobile | 100 | 100 | 100 | 100 | 0,018383 | 1.346 ms | 14 ms |
| PT / desktop | 100 | 100 | 100 | 100 | 0,020028 | 501 ms | 0 ms |
| EN / mobile | 100 | 100 | 100 | 100 | 0 | 1.408 ms | 14 ms |
| EN / desktop | 100 | 100 | 100 | 100 | 0,018170 | 502 ms | 0 ms |

Todas as categorias 100 em todas as execuções; CLS máximo 0,020028; zero run warnings. Metas P≥95 e CLS<0,05 cumpridas. São resultados locais do portfólio, sem equivalência a dados de campo ou aos produtos descritos.

Uma rodada exploratória anterior ao ajuste final de legibilidade não integra a tabela. As tentativas iniciais de navegador no sandbox falharam por acesso local/porta de depuração; as verificações finais usaram execução autorizada com servidor local. Nenhuma alteração de configuração do sistema ou instalação foi necessária.

## Reprodução dos checks

Na pasta de workspace que contém `github-pages` e a bancada `.audit-tools` existente (Playwright, Lighthouse e chrome-launcher), com Chrome instalado:

```powershell
node github-pages/docs/evidence/etapa-11/tools/checks.mjs
node github-pages/docs/evidence/etapa-11/tools/lighthouse.mjs
```

Geração/validação dos PDFs é independente dessa bancada; ver [instruções](../../cv/README.md). Os scripts de navegador reutilizam a bancada anterior e não adicionam pacotes ao site. O servidor de ensaio anterior usa `application/octet-stream` para PDF; o atributo `download` e o conteúdo binário foram verificados. O MIME da hospedagem futura deve ser conferido na validação de publicação.

## Pendências e limites

Aprovação editorial dos dois candidatos; harmonizar a afirmação de mais de oito anos na home/metadados com a cronologia confirmada; confirmar histórico anterior a abril de 2019, disponibilidade/e-mail e, se desejado, formação/certificados/idiomas/LinkedIn. Formação e idiomas omitidos nos candidatos por falta de dados. URLs canônicas futuras verificadas localmente, sem alegação de publicação.

Chrome 158/Windows, desktop e mobile emulado. Sem aparelho físico, outros motores, leitor de tela ou envio real de contato. Nenhuma suíte dos produtos ou auditoria anterior reexecutada. Aprovação editorial e autorização de publicação continuam separadas da conclusão técnica.
