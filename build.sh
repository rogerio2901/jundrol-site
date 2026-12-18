#!/bin/sh
set -e
for n in "" $(seq 2 30); do node patch$n.mjs; done
node produtos-fotos.mjs
node automacao-fotos.mjs
node fotos-extra.mjs
node catalog-index.mjs
node build.mjs
npm install --prefix /tmp/jundrol-news --no-save sharp@0.34.5
ln -s /tmp/jundrol-news/node_modules/sharp node_modules/sharp 2>/dev/null || true
node news.mjs
node news-menu.mjs
node precisao.mjs
node atendimento.mjs
node aviso.mjs
node analytics.mjs
node local.mjs
node seo.mjs
node geo.mjs
