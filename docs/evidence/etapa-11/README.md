# Etapa 11 - currículos e contato

## Estado corrente: complemento profissional confirmado

Quatro currículos candidatos, duas páginas A4 cada: Software Engineering PT/EN e Gameplay Engineering PT/EN. Informações profissionais confirmadas diretamente pelo proprietário em 2026-12-08; pendências factuais das etapas 02, 04, 10 e 11 encerradas. Aprovação editorial integral das traduções e dos quatro documentos permanece pendente.

- [Evidências e resultados atuais](complemento/README.md)
- [Fonte autorizada e confirmações](complemento/OWNER_CONFIRMATIONS.md)
- [Revisão de conteúdo atual](CV_CONTENT_REVIEW.md)
- [Fonte editável e geração compartilhada](../../cv/README.md)

Sem merge, publicação ou início da Etapa 12. Commit e push somente em `feat/portfolio-v2`.

## Registro histórico da primeira entrega

Os arquivos diretamente nesta pasta (`checks.json`, `pdf-validation.json`, `cv-pt-br-*`, `cv-en-us-*`, `screens/` e `lighthouse/`) documentam a primeira entrega em `d7ebb7d`, anterior ao complemento. Não representam os quatro candidatos atuais. Naquela entrega eram dois PDFs de duas páginas, 20 casos de viewport/JS, oito downloads por teclado, quatro cenários de cópia e 41 links locais; Lighthouse com 100 nas quatro categorias em 12 execuções e CLS máximo 0,020028. Esses registros foram preservados, sem repetir auditorias das etapas anteriores.

Os caminhos legados de PDF foram substituídos na branch; versões anteriores continuam recuperáveis pelo histórico Git. Os scripts em `tools/` agora validam os quatro documentos e escrevem os resultados novos em `complemento/`.
