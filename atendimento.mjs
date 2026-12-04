// atendimento.mjs: página /area-de-atendimento/ (onde a Jund-Rol entrega e como envia).
// Informação dada pelo Rogerio em 04/12/2026: Jundiaí, Campinas e região com entrega própria;
// demais cidades do estado de SP sob consulta; todo o Brasil por Correios e transportadoras rodoviárias e aéreas.
// Também: link no rodapé de todas as páginas e um bloco "Atendemos..." nas páginas de Rocol e HIWIN.
// Roda depois do precisao.mjs e antes do aviso.mjs e do seo.mjs.
import fs from 'node:fs';
import path from 'node:path';

const origin = 'https://jundrol.com.br';
const WA = '5511996041937';
const ROUTE = '/area-de-atendimento/';
const TITLE = 'Área de atendimento: Jundiaí, Campinas e Brasil | Jund-Rol';
const DESC = 'Entrega em Jundiaí, Campinas e região, retirada no balcão e envio para todo o Brasil por Correios e transportadoras rodoviárias e aéreas.';
if (TITLE.length > 60 || DESC.length > 155) throw Error('atendimento.mjs: título ou descrição longos');

const icon = n => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const shell = fs.readFileSync('dist/404.html', 'utf8');
const headAssets = (shell.match(/<link rel="(?:icon|preload|stylesheet)"[^>]*>|<script type="module"[^>]*><\/script>/g) || []).join('\n');
const bodyOpen = shell.slice(shell.indexOf('<body'), shell.indexOf('<main'));
const bodyClose = shell.slice(shell.indexOf('</main>') + 7, shell.lastIndexOf('</html>')).replace(/<\/body>\s*$/, '');
if (!bodyOpen || !bodyClose.includes('<footer')) throw Error('atendimento.mjs: moldura do site não encontrada');

const body = `<nav class="breadcrumb wrap" aria-label="Você está aqui"><ol><li><a href="/">Início</a></li><li><span aria-current="page">Área de atendimento</span></li></ol></nav>
<article class="wrap article area">
  <header class="article-head">
    <p class="eyebrow">Entregas e envios</p>
    <h1>Área de atendimento</h1>
    <p class="article-lead">De Jundiaí para todo o Brasil desde 1988. Entregamos em Jundiaí, Campinas e região e enviamos rolamentos, mancais, correias, lubrificantes e componentes HIWIN para qualquer estado.</p>
  </header>
  <ul class="area-grid">
    <li><h2>Jundiaí, Campinas e região</h2><p>Entrega própria nas cidades da região de Jundiaí e de Campinas, além da retirada no balcão.</p></li>
    <li><h2>Estado de São Paulo</h2><p>Para as demais cidades do estado, como Sorocaba, São José dos Campos e a Grande São Paulo, combinamos a melhor forma de envio conforme o pedido.</p></li>
    <li><h2>Todo o Brasil</h2><p>Envio por Correios e por transportadoras rodoviárias e aéreas para MG, PR, RJ e os demais estados.</p></li>
  </ul>
  <div class="article-body">
<h2>Retirada no balcão</h2>
<p>A loja fica na Rua Fortunato Mori, 502, Vila Vianelo, em Jundiaí (SP), com atendimento de segunda a sexta, das 8h às 17h30. Para separar o pedido antes de vir, mande a lista pelo WhatsApp. <a href="/contato/">Ver endereço e como chegar</a>.</p>
<h2>Como pedir de fora da região</h2>
<ul>
  <li>Envie o código, as medidas ou uma foto da peça pelo WhatsApp ou pela <a href="/orcamento/">lista de orçamento</a>;</li>
  <li>Informe a cidade e o CEP de entrega;</li>
  <li>A equipe responde com preço, disponibilidade e as opções de envio, com prazo e frete de cada uma.</li>
</ul>
<h2>O que enviamos</h2>
<p>Toda a linha do site: <a href="/produtos/rolamentos/">rolamentos</a>, <a href="/marcas/nsk/rolamentos-de-precisao/">rolamentos de precisão NSK</a>, <a href="/produtos/mancais/">mancais</a>, <a href="/produtos/correias/">correias</a>, <a href="/produtos/vedacoes/">retentores e vedações</a>, <a href="/marcas/rocol/">lubrificantes Rocol</a> e a linha <a href="/marcas/hiwin/">HIWIN</a> de <a href="/automacao/guias-lineares-hiwin/">guias lineares</a>, <a href="/automacao/fusos-de-esferas-hiwin/">fusos de esferas</a> e <a href="/automacao/robos-industriais-hiwin/">robôs</a>.</p>
  </div>
  <aside class="article-cta">
    <h2 class="h4">Quer saber prazo e frete para a sua cidade?</h2>
    <p>Mande o código da peça e o CEP de entrega pelo WhatsApp.</p>
    <div class="button-row"><a class="btn btn-wa" href="${waLink('Olá, equipe Jund-Rol! Gostaria de saber prazo e frete para a minha cidade. CEP:')}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}<span>Falar no WhatsApp</span></a><a class="btn btn-outline" href="/contato/">Outros contatos${icon('arrow')}</a></div>
  </aside>
</article>`;

const CSS = `<style>
.area .article-head{padding-top:20px}
.area-grid{list-style:none;padding:0;margin:8px 0 12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.area-grid li{padding:18px 20px;border:1px solid var(--line);border-radius:var(--radius-lg);background:#fff}
.area-grid h2{font-size:1.15rem;margin:0 0 6px}
.area-grid p{margin:0;line-height:1.6}
.area-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding:20px 24px;border-radius:var(--radius-lg);background:var(--brand-soft);margin-bottom:48px}
.area-band p{margin:0;color:var(--ink-2)}
@media(max-width:800px){.area-grid{grid-template-columns:1fr}}
</style>`;

const crumbs = [['Início', '/'], ['Área de atendimento', ROUTE]];
const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: origin + u })) };

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${origin}${ROUTE}">
<meta name="theme-color" content="#1E04AC">
<meta property="og:locale" content="pt_BR"><meta property="og:type" content="website"><meta property="og:site_name" content="Jund-Rol Rolamentos">
<meta property="og:title" content="${esc(TITLE)}"><meta property="og:description" content="${esc(DESC)}"><meta property="og:url" content="${origin}${ROUTE}">
<meta property="og:image" content="${origin}/assets/og-jundrol.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Logo da Jund-Rol Rolamentos">
${headAssets}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
${CSS}
</head>
${bodyOpen}<main id="conteudo" tabindex="-1">
${body}
</main>${bodyClose}</body>
</html>
`;
fs.mkdirSync(path.join('dist', ROUTE), { recursive: true });
fs.writeFileSync(path.join('dist', ROUTE, 'index.html'), html);

// Footer link on every page.
let n = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const h = fs.readFileSync(p, 'utf8');
    const out = h.replace('<a href="/contato/">Contato</a><a href="/privacidade/">', `<a href="/contato/">Contato</a><a href="${ROUTE}">Área de atendimento</a><a href="/privacidade/">`);
    if (out !== h) { fs.writeFileSync(p, out); n++; }
  }
})('dist');
if (!n) throw Error('atendimento.mjs: link do rodapé não inserido');

// "Atendemos..." band on Rocol and HIWIN pages, right before the final call to action.
const band = `<section class="wrap"><div class="area-band" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding:20px 24px;border-radius:16px;background:var(--brand-soft);margin:8px auto 48px"><p style="margin:0"><strong>Atendemos Jundiaí, Campinas e região</strong>, com envio para todo o estado de São Paulo e para o Brasil, inclusive MG, PR e RJ.</p><a class="btn btn-outline" href="${ROUTE}">Ver área de atendimento${icon('arrow')}</a></div></section>`;
for (const f of ['marcas/rocol', 'marcas/hiwin', 'automacao/guias-lineares-hiwin', 'automacao/fusos-de-esferas-hiwin', 'automacao/robos-industriais-hiwin']) {
  const file = `dist/${f}/index.html`;
  if (!fs.existsSync(file)) continue;
  const h = fs.readFileSync(file, 'utf8');
  const out = h.replace('<section class="final-cta">', band + '\n<section class="final-cta">');
  if (out === h) throw Error('atendimento.mjs: bloco não inserido em ' + f);
  fs.writeFileSync(file, out);
}

const SM = 'dist/sitemap.xml';
if (fs.existsSync(SM)) {
  const x = fs.readFileSync(SM, 'utf8');
  if (!x.includes(origin + ROUTE)) fs.writeFileSync(SM, x.replace(/\s*<\/urlset>\s*$/, `\n  <url><loc>${origin}${ROUTE}</loc></url>\n</urlset>\n`));
}
console.log('Área de atendimento gerada; link no rodapé de', n, 'páginas');
