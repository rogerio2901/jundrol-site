# Site Jund-Rol Rolamentos

Código do site **https://jundrol.com.br**, publicado no Cloudflare Pages.

## Como o site é gerado

É um site estático gerado por Node.js (sem framework). A Vercel lê o `vercel.json` e roda:

- instalação: `npm install` de `three`, `pdfjs-dist` e `tesseract.js` (versões fixas no `vercel.json`)
- build: `sh build.sh`, que gera a pasta `dist/`

O `build.sh` roda, nesta ordem:

1. `patch.mjs`, `patch2.mjs` … `patch30.mjs` (cada um ajusta o `build.mjs` e os arquivos em `src/`)
2. `produtos-fotos.mjs`, `automacao-fotos.mjs`, `fotos-extra.mjs`
3. `catalog-index.mjs` (índice de busca dos catálogos PDF; usa o cache em `content/catalog-cache/`)
4. `build.mjs` (gera as páginas)
5. `news.mjs` e `news-menu.mjs` (notícias em `content/noticias/`)
6. `seo.mjs` (canonical para jundrol.com.br, sitemap, títulos e descrições)
7. `geo.mjs` (**sempre por último**: robots.txt e dados estruturados JSON-LD; só mexe no `<head>`)

Para rodar localmente (Node 22 ou 24):

```sh
npm install --no-save three@0.160.0 pdfjs-dist@5.4.624 tesseract.js@6.0.1 @tesseract.js-data/por@1.0.0 @tesseract.js-data/eng@1.0.0
sh build.sh
npx serve dist
```

Atenção: os scripts de patch alteram arquivos no lugar. Para rodar de novo, volte os arquivos com `git checkout .` antes.

## Onde editar

- Textos e páginas: `build.mjs` e os `patch*.mjs` (o último patch que mexe numa parte é o que vale)
- Estilos: `src/styles.css`
- Notícias: um arquivo `.json` por notícia em `content/noticias/`
- Fotos, logos e catálogos PDF: `assets/`

## Cloudflare Pages

Configuração do projeto (Workers & Pages → Create → Pages → Connect to Git):

- Framework preset: **None**
- Build command:
  `npm install --no-save --no-audit --no-fund three@0.160.0 pdfjs-dist@5.4.624 tesseract.js@6.0.1 @tesseract.js-data/por@1.0.0 @tesseract.js-data/eng@1.0.0 && sh build.sh && node cloudflare.mjs`
- Build output directory: `dist`
- Variável de ambiente: `NODE_VERSION` = `22`

O `cloudflare.mjs` troca os PDFs acima de 25 MiB (limite do Cloudflare) pelas versões comprimidas da pasta `cloudflare/` e gera o arquivo `_headers`.

## Vercel (antigo)

O `vercel.json` continua no repositório caso o site volte para a Vercel.


- Projeto: `jundrol-rolamentos`, Framework "Other", sem variáveis de ambiente
- Domínios: `jundrol.com.br` (principal) e `www.jundrol.com.br` (redireciona)
- Os redirecionamentos 301 para jundrol.com.br estão no `vercel.json`
