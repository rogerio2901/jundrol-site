// analytics.mjs: Google Analytics 4 em todas as páginas.
// O ID fica em content/analytics.json ("ga4": "G-..."). Deixe vazio para desligar.
// Os cliques já marcados no site (data-track e o evento "jundrol:conversion" do app.js) viram eventos do GA4:
// whatsapp_click, phone_click, email_click, catalog_download, quote_start, quote_add, quote_review, quote_whatsapp_open.
// Também atualiza o trecho "Medição de cliques" da política de privacidade.
// Roda depois do aviso.mjs e antes do seo.mjs.
import fs from 'node:fs';
import path from 'node:path';
const FILE = 'content/analytics.json';
const id = fs.existsSync(FILE) ? (JSON.parse(fs.readFileSync(FILE, 'utf8')).ga4 || '').trim() : '';
if (!id) { console.log('Analytics: desligado'); process.exit(0); }
if (!/^G-[A-Z0-9]{6,12}$/.test(id)) throw Error('analytics.json: ID do GA4 inválido: ' + id);

// Loaded async, never blocks the page. Conversion events come from app.js (jundrol:conversion);
// links outside app.js's reach still carry data-track, handled by the same listener in app.js.
const tag = `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');document.addEventListener('jundrol:conversion',function(e){var d=e.detail||{};if(d.event)gtag('event',d.event,{page_path:d.page||location.pathname,link_location:d.location||''})});</script>`;

let n = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const h = fs.readFileSync(p, 'utf8');
    if (h.includes('googletagmanager.com/gtag/js') || !h.includes('</head>')) continue;
    fs.writeFileSync(p, h.replace('</head>', tag + '</head>'));
    n++;
  }
})('dist');

const PRIV = 'dist/privacidade/index.html';
if (fs.existsSync(PRIV)) {
  const h = fs.readFileSync(PRIV, 'utf8');
  const out = h.replace(/(<h2>Medição de cliques<\/h2>\s*<p>)[\s\S]*?(<\/p>)/, `$1O site usa o Google Analytics, do Google, para contar visitas e entender como o site é usado: páginas vistas, origem do acesso (por exemplo, uma busca no Google), tipo de aparelho e cliques em botões como WhatsApp, telefone, e-mail e orçamento. O conteúdo digitado na lista de orçamento nunca é enviado. O Google Analytics usa cookies e não armazena o endereço IP completo do visitante. Você pode bloquear esses cookies nas configurações do seu navegador. A plataforma de hospedagem pode tratar dados técnicos de acesso, como endereço IP, para operar e proteger o serviço.$2`);
  if (out === h) throw Error('analytics.mjs: trecho da política de privacidade não encontrado');
  fs.writeFileSync(PRIV, out);
}
console.log('Analytics', id, 'em', n, 'páginas');
