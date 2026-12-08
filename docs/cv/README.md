# Quatro currículos candidatos - fonte e reprodução

Estado: complemento da Etapa 11 concluído tecnicamente; aprovação editorial integral do proprietário pendente. Somente na branch `feat/portfolio-v2`, sem publicação.

## Arquivos gerados em assets/cv

| Direcionamento | Português brasileiro | Inglês americano |
| --- | --- | --- |
| Software Engineering | caio-henrique-software-engineer-pt.pdf | caio-henrique-software-engineer-en.pdf |
| Gameplay Engineering | caio-henrique-gameplay-engineering-pt.pdf | caio-henrique-gameplay-engineering-en.pdf |

Todos têm duas páginas A4. Os dois nomes legados da primeira entrega foram retirados dos assets e das homes; a entrega anterior permanece no histórico Git (`d7ebb7d`). Não houve publicação desses downloads.

## Modelo compartilhado

`content.json` contém contatos e confirmações do proprietário, um registro canônico das 12 experiências por idioma, disponibilidade e idiomas compartilhados. Cada idioma tem duas variantes editoriais: Software e Gameplay. A variante Gameplay usa resumos compactos dos vínculos; não duplica cargos, empresas ou datas. `generate.py` compartilha tipografia, margens, cabeçalho, links, experiências, idiomas e rodapé.

Software: resumo/competências e cinco vínculos na primeira página; demais vínculos, três projetos complementares e idiomas na segunda. Gameplay: transição, investigação independente, quatro projetos e idiomas na primeira; os 12 vínculos profissionais compactos na segunda. Links localizados para estudos e laboratório, além de e-mail, GitHub, portfólio e LinkedIn em todos.

Na raiz do repositório, com Python e as dependências fixadas em `requirements.txt`:

```powershell
python -m pip install -r docs/cv/requirements.txt
python docs/cv/generate.py
python docs/evidence/etapa-11/tools/validate_pdf.py
```

O validador regenera e compara bytes, verifica duas páginas por PDF, texto/ordem em pypdf e pdfplumber, cargos/períodos, contatos e links, e renderiza as oito páginas com `pdftoppm` (Poppler). Resultados em `docs/evidence/etapa-11/complemento/`. Inspecionar todas as imagens após qualquer edição relevante.

Usa Helvetica padrão PDF, sem fontes externas ou rasterização do texto. `.gitattributes` trata os PDFs como binários para evitar conversão LF/CRLF. Metadados invariantes e versões fixadas permitem reprodução byte a byte. Nenhuma dependência adicionada ao runtime do site.

Uma coluna e texto selecionável favorecem extração, sem alegação de certificação ATS universal ou PDF/UA. PDFs sem tags, sem teste em ATS comercial/leitor de tela. URLs de portfólio/estudos são destinos canônicos futuros verificados localmente, sem comprovar publicação.

[Confirmações autorizadas](../evidence/etapa-11/complemento/OWNER_CONFIRMATIONS.md), [revisão editorial](../evidence/etapa-11/CV_CONTENT_REVIEW.md) e [validação](../evidence/etapa-11/complemento/README.md).
