# Reprodução da auditoria

Scripts de diagnóstico; não fazem parte do runtime do portfólio e não publicam nada. Ambiente original: Windows, PowerShell, Node 24.12.0, Chrome em `C:/Program Files/Google/Chrome/Application/chrome.exe`. Ajustar esse caminho se necessário. Dependências: Playwright 1.65.2 e Lighthouse 13.7.0; Chrome original 158.0.8127.108.

A partir do diretório pai dos checkouts (`caayu-portifolio`), executar:

```powershell
New-Item -ItemType Directory -Force .audit-tools | Out-Null
Copy-Item github-pages/docs/evidence/tools/audit.mjs .audit-tools/audit.mjs
Copy-Item github-pages/docs/evidence/tools/lighthouse.mjs .audit-tools/lighthouse.mjs
npm install --prefix .audit-tools --no-audit --no-fund --save-exact playwright@1.65.2 lighthouse@13.7.0
node .audit-tools/audit.mjs
node .audit-tools/lighthouse.mjs
```

As saídas em `github-pages/docs/evidence` serão substituídas. Para preservar a baseline original, executar em uma cópia separada antes de comparar. A URL é o site público, portanto a coleta futura dependerá do conteúdo então publicado; a comparação SHA-256 identifica divergência com o checkout.

O script de navegador abre um contexto por viewport com DPR 1, aguarda rede e fontes, captura viewport e página completa, exercita modal/carrossel/menu/teclado do canvas, testa fallback sem JS e salva JSON. Os screenshots não registram transientes de fontes durante carregamento. Os testes do canvas verificam despacho de entrada e estado de botão, não equivalência visual do desenho.

O script Lighthouse lança Chrome headless com GPU desabilitada, usa defaults mobile e configuração desktop explícita no terceiro argumento da API. Salva JSON/HTML e extrai resumo. Pode receber `mobile` ou `desktop` como argumento para repetir só um perfil. Conferir `configSettings.formFactor` e `screenEmulation` antes de interpretar o resultado. O preset Lighthouse não usa os cinco tamanhos dos screenshots.

Consultas remotas de leitura usadas:

```powershell
gh api repos/Caayu/portfolio/pages
gh api repos/Caayu/portfolio/actions/workflows
git -C github-pages ls-remote origin refs/heads/main refs/heads/feat/portfolio-v2
```

`publication.json` registra os campos relevantes retornados; não contém credenciais. Em ambiente com rede restrita, permitir rede para as ferramentas de medição/consulta. Nenhum serviço local foi iniciado e nenhuma configuração do site foi alterada.
