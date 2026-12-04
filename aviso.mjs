// aviso.mjs: faixa de aviso no topo de todas as páginas (feriados, recesso etc.).
// Para mudar o aviso, edite content/aviso.json:
//   ativo  true/false, liga ou desliga
//   titulo texto em negrito no começo (ex.: "Fim de ano")
//   texto  o resto da frase
//   ate    último dia (AAAA-MM-DD) em que o aviso aparece. Depois disso ele some sozinho,
//          mesmo sem publicar o site de novo, e também não é mais gerado no próximo build.
// Roda depois do news-menu.mjs e antes do seo.mjs.
import fs from 'node:fs';
import path from 'node:path';
const FILE = 'content/aviso.json';
if (!fs.existsSync(FILE)) process.exit(0);
const a = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const today = new Date().toISOString().slice(0, 10);
if (!a.ativo || !a.texto || (a.ate && a.ate < today)) { console.log('Aviso: desligado'); process.exit(0); }
if (a.ate && !/^\d{4}-\d{2}-\d{2}$/.test(a.ate)) throw Error('aviso.json: "ate" deve ser AAAA-MM-DD');
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Hidden from the day after "ate" (Brasília time) by a tiny inline script, so it disappears even without a new deploy.
const until = a.ate ? `<script>(function(){var e=document.getElementById('aviso-site');if(e&&new Date()>new Date('${a.ate}T23:59:59-03:00'))e.remove()})()</script>` : '';
const css = '<style>.site-notice{background:#ffe9a8;color:#3b2e00;font-size:.95rem;line-height:1.4}.site-notice .wrap{padding-block:8px;text-align:center}.site-notice strong{font-weight:700}</style>';
const bar = `${css}<div class="site-notice" id="aviso-site" role="note"><div class="wrap">${a.titulo ? `<strong>${esc(a.titulo)}:</strong> ` : ''}${esc(a.texto)}</div></div>${until}`;
let n = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const h = fs.readFileSync(p, 'utf8');
    if (h.includes('id="aviso-site"')) continue;
    // Right before the top bar when there is one, otherwise right after the opening <body>.
    let out = h.replace('<div class="topbar">', bar + '<div class="topbar">');
    if (out === h) out = h.replace(/(<body\b[^>]*>(?:\s*<svg\b[\s\S]*?<\/svg>)?)/, `$1${bar}`);
    if (out !== h) { fs.writeFileSync(p, out); n++; }
  }
})('dist');
console.log('Aviso em', n, 'páginas, até', a.ate || 'sem data');
