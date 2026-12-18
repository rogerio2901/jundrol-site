// Ajustes para publicar no Cloudflare Pages. Roda depois do build.sh (que termina com seo.mjs).
// 1. O Cloudflare Pages não aceita arquivos acima de 25 MiB. Os PDFs grandes têm uma versão
//    comprimida (mesmas páginas e mesmo texto) em cloudflare/, que substitui a original em dist/.
// 2. Gera dist/_headers com os mesmos cabeçalhos que o vercel.json usava, mais noindex nos endereços
//    *.pages.dev (cópias do site para teste), para o Google indexar só jundrol.com.br.
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'dist';
const LIMIT = 25 * 1024 * 1024;

const metaPath = path.join(OUT, 'assets/busca/meta.json');
const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : null;
for (const f of fs.existsSync('cloudflare') ? fs.readdirSync('cloudflare') : []) {
  if (!f.endsWith('.pdf')) continue;
  const dest = path.join(OUT, 'assets/catalogos', f);
  if (!fs.existsSync(dest)) continue;
  fs.copyFileSync(path.join('cloudflare', f), dest);
  const bytes = fs.statSync(dest).size;
  const c = meta?.catalogs.find(c => c.file === `/assets/catalogos/${f}`);
  if (c) c.bytes = bytes;
  console.log(`cloudflare: ${f} -> ${(bytes / 1048576).toFixed(1)} MiB`);
}
if (meta) fs.writeFileSync(metaPath, JSON.stringify(meta));

fs.writeFileSync(path.join(OUT, '_headers'), `/assets/*
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
https://:project.pages.dev/*
  X-Robots-Tag: noindex
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
`);

// Confere os limites do plano grátis antes de publicar.
let files = 0;
const big = [];
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
  const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else { files++; if (fs.statSync(p).size > LIMIT) big.push(p); }
} };
walk(OUT);
console.log(`cloudflare: ${files} arquivos em dist (limite 20000)`);
if (big.length || files > 20000) {
  console.error(`cloudflare: arquivos acima de 25 MiB: ${big.join(', ') || 'nenhum'}`);
  process.exit(1);
}
