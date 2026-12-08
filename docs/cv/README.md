# Currículos candidatos PT-BR / EN-US

Estado: conclusão técnica da Etapa 11; aprovação editorial do proprietário pendente. Não publicar automaticamente. Os PDFs em `assets/cv/` estão preparados somente na branch `feat/portfolio-v2`.

## Atualização e geração

`content.json` é a fonte editorial editável dos dois idiomas. `generate.py` define o layout e gera duas páginas A4 por idioma, com quebra após RD. Não editar o PDF diretamente. Empresas, cargos e períodos vieram das homes aprovadas em `855e51c70fce67daea04c0d9e11c1b9f7a07c0b2`; detalhes e limites em [CV_CONTENT_REVIEW](../evidence/etapa-11/CV_CONTENT_REVIEW.md).

Requer Python e as versões em `requirements.txt`. ReportLab gera; pypdf e pdfplumber validam. No ambiente desta entrega foram usados os pacotes já disponíveis no runtime do Codex, sem instalar dependências no site.

Na raiz do repositório:

```powershell
python -m pip install -r docs/cv/requirements.txt
python docs/cv/generate.py
python docs/evidence/etapa-11/tools/validate_pdf.py
pdftoppm -scale-to 1400 -png assets/cv/caio-henrique-pt-br.pdf docs/evidence/etapa-11/cv-pt-br
pdftoppm -scale-to 1400 -png assets/cv/caio-henrique-en-us.pdf docs/evidence/etapa-11/cv-en-us
```

O gerador resolve caminhos a partir do próprio arquivo. Usa Helvetica padrão PDF, texto real e links anotados; não requer fontes externas nem rasterização. Metadados invariantes permitem reprodução byte a byte nas versões fixadas. Conferir as quatro imagens após qualquer edição e manter ambas as traduções coerentes. Se o conteúdo aumentar, rever a paginação; o validador exige duas páginas e leitura sequencial.

`.gitattributes` trata os PDFs como binários para impedir conversão LF/CRLF em checkouts. Os bytes preparados para commit foram conferidos contra os arquivos validados.

A estrutura favorece extração simples, mas não constitui certificação ATS universal nem PDF/UA. Os arquivos não têm estrutura de tags para acessibilidade. Não foram testados em serviços de recrutamento ou leitor de tela.

Os links de portfólio/estudos usam as URLs canônicas futuras. Os destinos foram conferidos localmente sob `/portfolio/`; isso não confirma publicação em produção.
