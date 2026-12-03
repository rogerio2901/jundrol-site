// Static site generator for jundrol-rolamentos. No dependencies: `node build.mjs` writes ./dist.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { inCategory } from './src/core.js';

const OUT = 'dist';
const SITE = 'https://jundrol-rolamentos.vercel.app';
const data = JSON.parse(fs.readFileSync('assets/catalog.json', 'utf8'));
const docIndex = JSON.parse(fs.readFileSync('assets/document-index.json', 'utf8'));
const C = data.company;
const WA = C.whatsapp;
const WA_LABEL = '(11) 99604-1937';
const PHONE1 = { label: C.phone, href: 'tel:+551133085800' };
const PHONE2 = { label: C.phone2, href: 'tel:+551145215022' };
const ADDRESS_LINE = `${C.address}, ${C.district}, CEP ${C.postalCode}`;
const MAPS_ROUTE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${C.address}, Vila Vianelo, Jundiaí - SP, ${C.postalCode}`)}`;
const MAPS_SEARCH = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Jund-Rol Rolamentos ${C.address}, Jundiaí SP`)}`;
const PDF_MB = (() => { try { return (fs.statSync('assets/catalogo-jundrol.pdf').size / 1e6).toFixed(1).replace('.', ','); } catch { return '16,9'; } })();
const VIDEOS = [
  { id: 'jlh5ypNSMyM', title: 'Como os rolamentos de esferas são fabricados', text: 'Visita à produção de rolamentos de uma carreira de esferas da NSK.' },
  { id: 'uTPgpvW8ios', title: 'Por dentro dos rolamentos de alta precisão', text: 'Processos de fabricação e aplicações da linha de alta precisão da NSK.' },
  { id: 'yY_1pP7aMvg', title: 'A fabricação das guias lineares', text: 'Produção de guias de esferas e de rolos para movimentação linear.' }
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* ---------- Data preparation ---------- */
const categories = data.categories;
const catById = new Map(categories.map(c => [c.id, c]));
const familyOf = new Map();
for (const c of categories) for (const g of c.groups || []) for (const it of g.items) {
  if (!familyOf.has(it.product)) familyOf.set(it.product, g.name);
}
const products = data.products.map(p => {
  const spec = (p.specs || []).find(([k]) => k === 'Grupo' || k === 'Família' || k === 'Linha');
  return { ...p, family: familyOf.get(p.id) || (spec && spec[1] !== 'Sob consulta' ? spec[1] : 'Outras famílias') };
});
const productById = new Map(products.map(p => [p.id, p]));
const productsIn = cat => products.filter(p => inCategory(p, cat));
const brands = data.brands.map(b => ({ ...b, slug: b.name.toLowerCase() }));
const brandBySlug = new Map(brands.map(b => [b.name, b]));
const catalogueTotal = products.length;

// Catalogue pages that cover each product (from the PDF's table of contents).
function docPages(p) {
  const id = p.id;
  if (id.includes('roldanas')) return [4, 5, 6];
  if (id.includes('rolos-cruzados')) return [7, 8];
  if (/rotulas|terminais|agulha|lineares/.test(id) && (p.category === 'rolamentos' || p.category === 'movimentacao-linear')) return [9, 10];
  if (p.category === 'correias') return /sincroniz|poliuretano/i.test(p.family) ? [14, 15, 16] : [11, 12, 13];
  if (p.category === 'mancais') return [17, 18];
  return [];
}
const CATEGORY_DOCS = { rolamentos: [4, 7, 9], correias: [11, 14], mancais: [17], 'movimentacao-linear': [9] };
const pageTitle = n => (docIndex.find(d => d.number === n) || {}).title || `Página ${n}`;

/* ---------- Assets ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.cpSync('assets', path.join(OUT, 'assets'), { recursive: true });
const hashed = {};
for (const f of ['styles.css', 'app.js', 'core.js']) {
  const src = fs.readFileSync(path.join('src', f));
  fs.writeFileSync(path.join(OUT, 'assets', f), src);
  hashed[f] = `/assets/${f}?v=${crypto.createHash('sha1').update(src).digest('hex').slice(0, 10)}`;
}
// Imports inside app.js must point to the same versioned core.js.
const appPath = path.join(OUT, 'assets', 'app.js');
fs.writeFileSync(appPath, fs.readFileSync(appPath, 'utf8').replace("from './core.js'", `from '${hashed['core.js']}'`));
hashed['app.js'] = `/assets/app.js?v=${crypto.createHash('sha1').update(fs.readFileSync(appPath)).digest('hex').slice(0, 10)}`;
// Compact client data: everything the filters and the quote list need, nothing more.
fs.writeFileSync(path.join(OUT, 'assets', 'products.json'), JSON.stringify({
  whatsapp: WA,
  products: products.map(({ id, name, brand, category, relatedCategories, family, references, keywords, image }) =>
    ({ id, name, brand, category, relatedCategories, family, references, keywords, image }))
}));

/* ---------- Icons ---------- */
const ICONS = {
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>',
  phone: '<path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2-2-5Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4V8Z"/><circle cx="12" cy="13" r="3.5"/>',
  ruler: '<path d="M3 17 17 3l4 4L7 21l-4-4Z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  play: '<path d="M8 5v14l11-7L8 5Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  whatsapp: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.5-4.8a8.5 8.5 0 1 1 16-4.1Z"/><path d="M8.6 8.2c.3-.6.6-.6.9-.6h.6c.2 0 .4.1.6.5l.8 1.9c.1.3 0 .5-.1.7l-.5.6c-.1.2-.2.4 0 .6.6 1 1.5 1.9 2.6 2.4.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.4.5 0 .5-.2 1.2-.8 1.6-.5.4-1.4.6-2.2.4-1.4-.4-2.9-1.2-4.1-2.4-1.1-1.1-1.9-2.4-2.2-3.6-.2-.9 0-1.8.3-2.5Z" fill="currentColor" stroke="none"/>'
};
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICONS)
  .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')}</defs></svg>`;
const icon = (name, cls = '') => `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

/* ---------- Shared fragments ---------- */
const NAV = [
  ['/produtos/', 'Produtos'], ['/marcas/', 'Marcas'], ['/catalogo/', 'Catálogo'],
  ['/empresa/', 'Empresa'], ['/treinamentos/', 'Treinamentos AIP'], ['/contato/', 'Contato']
];
const btnWa = (text, label = 'Falar no WhatsApp', cls = '', track = 'whatsapp_click') =>
  `<a class="btn btn-wa ${cls}" href="${waLink(text)}" target="_blank" rel="noopener" data-track="${track}">${icon('whatsapp')}<span>${label}</span></a>`;

function header(current) {
  const links = NAV.map(([href, label]) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
<div class="topbar"><div class="wrap topbar-inner">
  <span>Desde 1988 em Jundiaí, SP · Atendimento em todo o Brasil</span>
  <span class="topbar-links"><a href="${PHONE1.href}" data-track="phone_click">${icon('phone')}${PHONE1.label}</a><a href="https://wa.me/${WA}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}WhatsApp ${WA_LABEL}</a></span>
</div></div>
<header class="site-header" id="topo">
  <div class="wrap header-inner">
    <a class="logo" href="/" aria-label="Jund-Rol Rolamentos, página inicial"><img src="/assets/logoJundRol.svg" alt="Jund-Rol Rolamentos" width="1442" height="693"></a>
    <nav class="main-nav" aria-label="Navegação principal">${links}</nav>
    <div class="header-actions">
      <a class="quote-link" href="/orcamento/" aria-label="Lista de orçamento" data-quote-link>${icon('list')}<span class="quote-link-text">Lista</span><span class="quote-badge" data-quote-count hidden>0</span></a>
      <a class="btn btn-primary btn-header" href="/orcamento/">Solicitar orçamento</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu-movel">${icon('menu')}<span class="sr-only">Abrir menu</span></button>
    </div>
  </div>
  <nav class="mobile-nav" id="menu-movel" aria-label="Menu" hidden>
    <div class="wrap">
      <a href="/">Início</a>${links}
      <a class="btn btn-primary" href="/orcamento/">Solicitar orçamento</a>
      ${btnWa('Olá, equipe Jund-Rol! Gostaria de ajuda para encontrar uma peça.', 'Falar no WhatsApp')}
      <p class="mobile-nav-contact"><a href="${PHONE1.href}" data-track="phone_click">${PHONE1.label}</a> · <a href="${PHONE2.href}" data-track="phone_click">${PHONE2.label}</a></p>
    </div>
  </nav>
</header>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a href="/" class="footer-logo" aria-label="Jund-Rol Rolamentos, página inicial"><img src="/assets/logoJundRol.svg" alt="Jund-Rol Rolamentos" width="1442" height="693" loading="lazy"></a>
      <p>Rolamentos e componentes para manutenção, transmissão e movimentação industrial. Desde 1988 em Jundiaí, com atendimento em todo o Brasil.</p>
    </div>
    <nav aria-label="Rodapé: produtos">
      <h2>Produtos</h2>
      ${categories.map(c => `<a href="/produtos/${c.id}/">${esc(c.name)}</a>`).join('')}
    </nav>
    <nav aria-label="Rodapé: institucional">
      <h2>Jund-Rol</h2>
      <a href="/empresa/">Empresa</a><a href="/marcas/">Marcas</a><a href="/catalogo/">Catálogo online e PDF</a><a href="/treinamentos/">Treinamentos AIP</a><a href="/orcamento/">Solicitar orçamento</a><a href="/contato/">Contato</a><a href="/privacidade/">Política de privacidade</a>
    </nav>
    <div class="footer-contact">
      <h2>Contato</h2>
      <a href="https://wa.me/${WA}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}WhatsApp ${WA_LABEL}</a>
      <a href="${PHONE1.href}" data-track="phone_click">${icon('phone')}${PHONE1.label}</a>
      <a href="${PHONE2.href}" data-track="phone_click">${icon('phone')}${PHONE2.label}</a>
      ${C.emails.map(e => `<a href="mailto:${e}" data-track="email_click">${icon('mail')}${e}</a>`).join('')}
      <address>${icon('pin')}<span>${esc(C.address)}<br>${esc(C.district)}<br>CEP ${C.postalCode}</span></address>
      <a href="${MAPS_ROUTE}" target="_blank" rel="noopener" class="footer-route">Como chegar${icon('external')}</a>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span>© ${new Date().getFullYear()} Jund-Rol Rolamentos. Marcas e logotipos pertencem aos respectivos titulares.</span>
    <a href="/privacidade/">Política de privacidade</a>
  </div>
</footer>
<a class="floating-wa" href="${waLink('Olá, equipe Jund-Rol! Gostaria de consultar uma peça.')}" target="_blank" rel="noopener" data-track="whatsapp_click" aria-label="Conversar com a Jund-Rol no WhatsApp">${icon('whatsapp')}<span>WhatsApp</span></a>
<div class="toast" role="status" aria-live="polite" hidden></div>`;
}

const orgLd = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${SITE}/#empresa`,
  name: C.name, url: `${SITE}/`, logo: `${SITE}/assets/logoJundRol.svg`, image: `${SITE}/assets/empresa.webp`,
  foundingDate: C.since, telephone: '+55-11-3308-5800', email: C.emails[0],
  address: { '@type': 'PostalAddress', streetAddress: C.address, addressLocality: 'Jundiaí', addressRegion: 'SP', postalCode: C.postalCode, addressCountry: 'BR' },
  areaServed: { '@type': 'Country', name: 'Brasil' },
  contactPoint: [{ '@type': 'ContactPoint', telephone: '+55-11-99604-1937', contactType: 'sales', availableLanguage: 'Portuguese' }]
};
const crumbsLd = crumbs => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${url}` }))
});
const breadcrumb = crumbs => `<nav class="breadcrumb wrap" aria-label="Você está aqui"><ol>${crumbs.map(([name, url], i) =>
  i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(name)}</span></li>` : `<li><a href="${url}">${esc(name)}</a></li>`).join('')}</ol></nav>`;

function page({ url, title, description, body, current, ld = [], bodyClass = '', image = '/assets/hero.webp', preload = '' }) {
  const fullTitle = url === '/' ? title : `${title} | Jund-Rol Rolamentos`;
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${url}">
<meta name="theme-color" content="#2902b4">
<meta property="og:locale" content="pt_BR"><meta property="og:type" content="website"><meta property="og:site_name" content="Jund-Rol Rolamentos">
<meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}${image}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="preload" href="/assets/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
${preload}<link rel="stylesheet" href="${hashed['styles.css']}">
<script type="module" src="${hashed['app.js']}"></script>
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${bodyClass}">
${sprite}
${header(current)}
<main id="conteudo" tabindex="-1">
${body}
</main>
${footer()}
</body>
</html>`;
  const file = url === '/404.html' ? path.join(OUT, '404.html') : path.join(OUT, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  if (url !== '/404.html') sitemap.push(url);
}
const sitemap = [];

/* ---------- Reusable sections ---------- */
const productImg = (p, loading = 'lazy') => {
  const c = catById.get(p.category);
  return `<img src="/assets/${esc(p.image)}" alt="Imagem ilustrativa da linha ${esc(c ? c.name : '')}" loading="${loading}" decoding="async">`;
};

function productCard(p, headingLevel = 3) {
  const c = catById.get(p.category);
  const h = `h${headingLevel}`;
  return `<article class="product-card" data-product="${p.id}">
  <a class="product-media" href="/produto/${p.id}/" tabindex="-1" aria-hidden="true">${productImg(p)}</a>
  <div class="product-body">
    <p class="product-meta"><span>${esc(c.name)}</span>${p.brand ? `<span class="brand-tag">${esc(p.brand)}</span>` : ''}</p>
    <${h} class="product-name"><a href="/produto/${p.id}/">${esc(p.name)}</a></${h}>
    <p class="product-family">Família: ${esc(p.family)}</p>
    ${p.references?.length ? `<p class="product-refs">Ref.: ${esc(p.references.slice(0, 4).join(', '))}${p.references.length > 4 ? '…' : ''}</p>` : ''}
    <div class="product-actions">
      <a class="link-arrow" href="/produto/${p.id}/">Ver detalhes<span class="sr-only"> de ${esc(p.name)}</span>${icon('arrow')}</a>
      <button class="btn btn-small btn-outline" type="button" data-add="${p.id}">${icon('plus')}<span>Orçamento</span><span class="sr-only"> para ${esc(p.name)}</span></button>
    </div>
  </div>
</article>`;
}

function catalogueBrowser({ category = null, all = false }) {
  const list = category ? productsIn(category.id) : products;
  const brandOpts = [...new Set(list.map(p => p.brand).filter(Boolean))].sort();
  const familyOpts = category ? [...new Set(list.map(p => p.family))] : [];
  return `<section class="catalogue wrap" id="busca" data-catalogue data-category="${category ? category.id : ''}" aria-labelledby="busca-titulo">
  <h2 class="sr-only" id="busca-titulo">Buscar e filtrar ${category ? esc(category.name.toLowerCase()) : 'produtos'}</h2>
  <form class="filters" role="search" data-filters>
    <div class="field field-search">
      <label for="f-q">Buscar por nome, código ou referência</label>
      <div class="input-icon">${icon('search')}<input id="f-q" name="q" type="search" autocomplete="off" maxlength="120" placeholder="${category ? `Ex.: ${esc((list.find(p => p.references?.length)?.references[0]) || list[0].name)}` : 'Ex.: 6205, NAS 5010, correia SPA, mancal UCP'}"></div>
    </div>
    ${all ? `<div class="field"><label for="f-categoria">Linha</label><select id="f-categoria" name="categoria"><option value="">Todas as linhas</option>${categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>` : ''}
    ${familyOpts.length > 1 ? `<div class="field"><label for="f-familia">Família</label><select id="f-familia" name="familia"><option value="">Todas as famílias</option>${familyOpts.map(f => `<option>${esc(f)}</option>`).join('')}</select></div>` : ''}
    ${brandOpts.length ? `<div class="field"><label for="f-marca">Marca</label><select id="f-marca" name="marca"><option value="">Todas as marcas</option>${brandOpts.map(b => `<option>${esc(b)}</option>`).join('')}</select></div>` : ''}
    <button class="btn btn-ghost" type="reset" data-clear>Limpar filtros</button>
  </form>
  <p class="results-status" data-results-status role="status" aria-live="polite">${plural(list.length, 'família ou série no catálogo', 'famílias e séries no catálogo')}</p>
  <div class="product-grid" data-results>
    ${list.map(p => productCard(p)).join('\n')}
  </div>
  <div class="load-more" data-more-wrap hidden><button class="btn btn-ghost" type="button" data-more>Mostrar mais resultados</button></div>
  <div class="empty-state" data-empty hidden>
    <h3>Nenhum item encontrado para essa busca.</h3>
    <p>Confira a grafia do código ou tente um termo mais curto, como a série (ex.: “6205” em vez de “6205-2RS-C3”). Se a peça não está no site, a equipe pode identificá-la pelo código, pelas medidas ou por uma foto.</p>
    <div class="button-row">
      <a class="btn btn-primary" href="/orcamento/" data-empty-quote>Adicionar como peça não encontrada</a>
      ${btnWa('Olá, equipe Jund-Rol! Não encontrei uma peça no site e gostaria de ajuda para identificá-la. Vou enviar foto/código.', 'Enviar foto pelo WhatsApp')}
      <button class="btn btn-ghost" type="button" data-clear>Limpar filtros</button>
    </div>
  </div>
  <noscript><p class="note">A busca e os filtros precisam de JavaScript. Todos os itens estão listados acima.</p></noscript>
</section>`;
}

const finalCta = (title = 'Precisa de preço e disponibilidade?', text = 'Envie a lista de componentes, o código ou as medidas da peça. A equipe confere as opções e responde pelo canal que você indicar.') => `<section class="final-cta">
  <div class="wrap final-cta-inner">
    <div>
      <h2>${title}</h2>
      <p>${text}</p>
    </div>
    <div class="button-row">
      <a class="btn btn-light" href="/orcamento/">Solicitar orçamento${icon('arrow')}</a>
      ${btnWa('Olá, equipe Jund-Rol! Gostaria de consultar preço e disponibilidade.', 'Falar no WhatsApp')}
    </div>
  </div>
</section>`;

const brandStrip = (heading = true) => `<section class="brands-band" aria-labelledby="marcas-titulo">
  <div class="wrap">
    <div class="band-head">
      <h2 id="marcas-titulo" class="${heading ? 'band-title' : 'sr-only'}">Marcas no fornecimento da Jund-Rol</h2>
      <a class="link-arrow" href="/marcas/">Ver marcas e linhas${icon('arrow')}</a>
    </div>
    <ul class="brand-logos">${brands.map(b => `<li><a href="/marcas/#${b.slug}" title="${esc(b.name)}: ${esc(b.line)}"><img src="/assets/${b.image}" alt="${esc(b.name)}" loading="lazy" decoding="async"></a></li>`).join('')}</ul>
  </div>
</section>`;

/* ---------- Home ---------- */
const lineCards = categories.map(c => {
  const n = productsIn(c.id).length;
  return `<li><a class="line-card" href="/produtos/${c.id}/">
  <span class="line-media"><img src="/assets/${c.image}" alt="" loading="lazy" decoding="async"></span>
  <span class="line-body">
    <span class="line-tag">${esc(c.tag)}</span>
    <span class="line-name">${esc(c.name)}</span>
    <span class="line-desc">${esc(c.description)}</span>
    <span class="line-foot"><span>${plural(n, 'família no catálogo', 'famílias no catálogo')}</span>${icon('arrow')}</span>
  </span>
</a></li>`;
}).join('');

page({
  url: '/', current: '/',
  title: 'Jund-Rol Rolamentos | Rolamentos e componentes industriais em Jundiaí',
  description: 'Desde 1988 em Jundiaí, a Jund-Rol fornece rolamentos, mancais, correias, lubrificantes e componentes industriais para empresas de todo o Brasil. Consulte preço e disponibilidade.',
  ld: [orgLd, { '@context': 'https://schema.org', '@type': 'WebSite', name: C.name, url: `${SITE}/`, potentialAction: { '@type': 'SearchAction', target: `${SITE}/produtos/?q={q}`, 'query-input': 'required name=q' } }],
  preload: '<link rel="preload" href="/assets/hero-bearing-poster.webp" as="image" media="(min-width: 761px)">\n',
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">Distribuidora de componentes industriais · Desde 1988</p>
      <h1>Rolamentos e componentes industriais para manter sua operação em movimento.</h1>
      <p class="hero-lead">Desde 1988, em Jundiaí, a Jund-Rol atende empresas de todo o Brasil com componentes para manutenção, transmissão e movimentação industrial.</p>
      <div class="button-row">
        <a class="btn btn-primary btn-lg" href="/orcamento/">Solicitar orçamento${icon('arrow')}</a>
        <a class="btn btn-secondary btn-lg" href="/produtos/#busca">${icon('search')}Encontrar meu produto</a>
      </div>
      <p class="hero-support">${icon('camera')}<span>Tem o código, as medidas ou uma foto da peça? <a href="${waLink('Olá, equipe Jund-Rol! Tenho uma foto/código de uma peça e gostaria de consultar.')}" target="_blank" rel="noopener" data-track="whatsapp_click">Envie pelo WhatsApp</a> e fale com nossa equipe.</span></p>
    </div>
    <div class="hero-media" data-hero-media>
      <picture>
        <source media="(max-width: 760px)" srcset="/assets/hero-mobile.webp">
        <img src="/assets/hero-bearing-poster.webp" alt="Rolamento industrial em detalhe" width="1600" height="900" fetchpriority="high">
      </picture>
      <video muted loop playsinline preload="none" poster="/assets/hero-bearing-poster.webp" aria-hidden="true" tabindex="-1" hidden>
        <source src="/assets/hero-bearing.mp4" type="video/mp4">
      </video>
      <button class="media-toggle" type="button" data-video-toggle hidden aria-pressed="false">${icon('pause')}<span>Pausar animação</span></button>
    </div>
  </div>
  <div class="wrap">
    <ul class="proof-bar">
      <li><strong>Desde 1988</strong><span>no mercado industrial</span></li>
      <li><strong>Jundiaí, SP</strong><span>atendimento em todo o Brasil</span></li>
      <li><strong>11 linhas</strong><span>${catalogueTotal} famílias e séries no catálogo</span></li>
      <li><strong>${brands.length} marcas</strong><span>NSK, IKO, FRM, Optibelt, HIWIN e outras</span></li>
    </ul>
  </div>
</section>

${brandStrip()}

<section class="section lines" id="linhas" aria-labelledby="linhas-titulo">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Linhas de produtos</p>
        <h2 id="linhas-titulo">Encontre a linha para sua aplicação.</h2>
      </div>
      <p>Onze linhas para manutenção, transmissão e movimentação. Em cada uma, busque por nome, código ou referência e adicione os itens ao orçamento.</p>
    </div>
    <ul class="line-grid">${lineCards}</ul>
    <p class="note center">Os números indicam famílias e séries cadastradas no site, não quantidade em estoque. Disponibilidade e prazo são confirmados no atendimento.</p>
  </div>
</section>

<section class="section quick" id="consulta-rapida" aria-labelledby="consulta-titulo">
  <div class="wrap quick-grid">
    <div class="quick-form-card">
      <p class="eyebrow">Consulta rápida</p>
      <h2 id="consulta-titulo">Já sabe o que precisa? Envie o código ou a descrição.</h2>
      <p>Informe a referência gravada na peça (ex.: 6205-2RS, NAS 5010, SPA 1250) ou descreva o componente. O item entra na sua lista de orçamento com a quantidade.</p>
      <form class="quick-form" data-quick-form novalidate>
        <div class="field field-grow">
          <label for="q-desc">Código ou descrição da peça</label>
          <input id="q-desc" name="description" maxlength="200" required placeholder="Ex.: rolamento 6205-2RS" autocomplete="off">
        </div>
        <div class="field field-qty">
          <label for="q-qty">Quantidade</label>
          <input id="q-qty" name="qty" type="number" inputmode="numeric" min="1" max="9999" value="1">
        </div>
        <button class="btn btn-primary" type="submit">Adicionar e continuar${icon('arrow')}</button>
        <p class="field-error" data-quick-error role="alert" hidden></p>
      </form>
      <p class="quick-alt">Prefere procurar no catálogo? <a href="/produtos/#busca">Buscar produtos por nome ou código</a>.</p>
    </div>
    <aside class="photo-card" aria-labelledby="foto-titulo">
      <span class="photo-icon">${icon('camera')}</span>
      <h3 id="foto-titulo">Não sabe identificar a peça?</h3>
      <p>Fotografe o componente e as inscrições, de preferência ao lado de uma régua. Envie pelo WhatsApp e a equipe ajuda a identificar o item.</p>
      ${btnWa('Olá, equipe Jund-Rol! Preciso identificar uma peça. Vou enviar fotos e medidas.', 'Enviar foto pelo WhatsApp')}
      <ul class="check-list">
        <li>${icon('check')}Código gravado na peça ou na embalagem</li>
        <li>${icon('check')}Medidas principais (furo, diâmetro externo, largura)</li>
        <li>${icon('check')}Equipamento e aplicação</li>
      </ul>
    </aside>
  </div>
</section>

<section class="section why" aria-labelledby="porque-titulo">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Por que comprar com a Jund-Rol</p>
        <h2 id="porque-titulo">O que muda para quem precisa repor um componente.</h2>
      </div>
    </div>
    <ul class="why-grid">
      <li>${icon('clock')}<h3>Experiência desde 1988</h3><p>Mais de três décadas atendendo manutenção industrial em Jundiaí e região. Você conversa com quem conhece o componente e a aplicação.</p></li>
      <li>${icon('tag')}<h3>Identificação por código, medida ou foto</h3><p>Comece com a informação que tem em mãos. A equipe cruza referências entre fabricantes para indicar o equivalente.</p></li>
      <li>${icon('grid')}<h3>Onze linhas em um só contato</h3><p>Rolamentos, mancais, correias, acoplamentos, vedações, lubrificantes e mais na mesma lista de orçamento.</p></li>
      <li>${icon('shield')}<h3>Marcas reconhecidas</h3><p>NSK, IKO, BRM, FRM, Optibelt, HIWIN, Rocol, LPS e Magnaflux fazem parte do fornecimento. Procedência para sua manutenção.</p></li>
      <li>${icon('truck')}<h3>Entrega com frota própria</h3><p>Frete grátis para Jundiaí, conforme condições comerciais. Para outras cidades e estados, consulte frete e prazo.</p></li>
      <li>${icon('users')}<h3>Atendimento direto</h3><p>WhatsApp, telefone e e-mail com a equipe comercial. Preço, disponibilidade e prazo são confirmados na conversa.</p></li>
    </ul>
  </div>
</section>

<section class="section company" aria-labelledby="empresa-titulo">
  <div class="wrap company-grid">
    <div class="company-photos">
      <figure class="photo-main"><img src="/assets/empresa.webp" alt="Fachada da Jund-Rol na Rua Fortunato Mori, em Jundiaí" width="1200" height="869" loading="lazy" decoding="async"><figcaption>Sede na Rua Fortunato Mori, 502 · Vila Vianelo, Jundiaí</figcaption></figure>
      <figure class="photo-side"><img src="/assets/empresa-interior.webp" alt="Interior da Jund-Rol com componentes organizados" width="1200" height="744" loading="lazy" decoding="async"></figure>
    </div>
    <div class="company-copy">
      <p class="eyebrow">Empresa e estrutura</p>
      <h2 id="empresa-titulo">Uma distribuidora de Jundiaí ao lado da manutenção industrial.</h2>
      <p>A Jund-Rol começou em 1988 abastecendo a indústria de Jundiaí e região. Hoje atende compradores, equipes de manutenção e oficinas em todo o Brasil, com linhas de rolamentos, transmissão, vedação e lubrificação.</p>
      <dl class="facts">
        <div><dt>15 mil</dt><dd>itens em estoque, segundo o catálogo da empresa</dd></div>
        <div><dt>${catalogueTotal}</dt><dd>famílias e séries organizadas neste site</dd></div>
        <div><dt>Frota própria</dt><dd>e frete grátis para Jundiaí</dd></div>
      </dl>
      <a class="link-arrow" href="/empresa/">Conheça a Jund-Rol${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="section catalog-teaser" aria-labelledby="catalogo-titulo">
  <div class="wrap catalog-grid">
    <a class="catalog-cover" href="/catalogo/"><img src="/assets/catalogo-p01.webp" alt="Capa do catálogo de produtos Jund-Rol" width="999" height="1414" loading="lazy" decoding="async"></a>
    <div>
      <p class="eyebrow">Catálogo de produtos</p>
      <h2 id="catalogo-titulo">Consulte séries, medidas e aplicações no catálogo.</h2>
      <p>${docIndex.length} páginas com rolamentos de rolos cilíndricos e cruzados, linha de precisão, correias de transmissão e sincronizadas e mancais, com tabelas de medidas e orientações para especificar.</p>
      <div class="catalog-actions">
        <a class="action-card" href="/catalogo/">${icon('book')}<span><strong>Consultar online</strong><small>Folheie e pesquise códigos no navegador</small></span></a>
        <a class="action-card" href="/assets/catalogo-jundrol.pdf" download data-track="catalog_download">${icon('download')}<span><strong>Baixar PDF</strong><small>Arquivo de ${PDF_MB} MB</small></span></a>
      </div>
    </div>
  </div>
</section>

<section class="section training-teaser" aria-labelledby="aip-titulo">
  <div class="wrap training-box">
    <div>
      <p class="eyebrow">Treinamentos AIP</p>
      <h2 id="aip-titulo">Treinamentos gratuitos para equipes de manutenção.</h2>
      <p>A Jund-Rol oferece treinamentos AIP com equipe especializada e vans equipadas, levando o conteúdo técnico até a empresa. Indicado para técnicos, mecânicos e responsáveis pela manutenção.</p>
    </div>
    <div class="training-steps">
      <ol>
        <li><strong>Conte sobre sua equipe</strong>Empresa, cidade e temas de interesse.</li>
        <li><strong>Consulte condições</strong>Gratuidade, formato e disponibilidade são confirmados no atendimento.</li>
      </ol>
      <div class="button-row">
        <a class="btn btn-light" href="/treinamentos/">Saiba mais${icon('arrow')}</a>
        ${btnWa('Olá, equipe Jund-Rol! Gostaria de consultar os treinamentos AIP. Empresa e cidade: ', 'Consultar disponibilidade')}
      </div>
    </div>
  </div>
</section>

${finalCta()}
`
});

/* ---------- Products: all ---------- */
page({
  url: '/produtos/', current: '/produtos/',
  title: 'Produtos: rolamentos, mancais, correias e componentes',
  description: `Busque entre ${catalogueTotal} famílias e séries de rolamentos, mancais, correias, acoplamentos, lubrificantes e outros componentes. Filtre por linha e marca e monte seu orçamento.`,
  ld: [crumbsLd([['Início', '/'], ['Produtos', '/produtos/']])],
  body: `${breadcrumb([['Início', '/'], ['Produtos', '/produtos/']])}
<section class="page-head wrap">
  <h1>Produtos</h1>
  <p>Encontre a linha para sua aplicação ou busque direto pelo nome, código ou referência. Adicione os itens à lista e consulte preço e disponibilidade.</p>
</section>
<section class="wrap" aria-labelledby="linhas-titulo">
  <h2 id="linhas-titulo" class="h3">Linhas de produtos</h2>
  <ul class="chip-lines">${categories.map(c => `<li><a href="/produtos/${c.id}/"><img src="/assets/${c.image}" alt="" loading="lazy"><span>${esc(c.name)}</span><small>${productsIn(c.id).length}</small></a></li>`).join('')}</ul>
</section>
${catalogueBrowser({ all: true })}
${finalCta('Não encontrou a peça?', 'Descreva o componente com código, medidas ou aplicação, ou envie uma foto pelo WhatsApp. A equipe ajuda a identificar.')}`
});

/* ---------- Category pages ---------- */
for (const c of categories) {
  const list = productsIn(c.id);
  const catBrands = [...new Set(list.map(p => p.brand).filter(Boolean))];
  const docs = CATEGORY_DOCS[c.id] || [];
  page({
    url: `/produtos/${c.id}/`, current: '/produtos/',
    title: `${c.name}: consulta e orçamento`,
    description: `${c.description} ${list.length} famílias e séries para consulta${catBrands.length ? `, com marcas como ${catBrands.slice(0, 3).join(', ')}` : ''}. Envie código, medidas ou aplicação.`.slice(0, 300),
    ld: [crumbsLd([['Início', '/'], ['Produtos', '/produtos/'], [c.name, `/produtos/${c.id}/`]])],
    body: `${breadcrumb([['Início', '/'], ['Produtos', '/produtos/'], [c.name, `/produtos/${c.id}/`]])}
<section class="category-head wrap">
  <div>
    <p class="eyebrow">${esc(c.tag)}</p>
    <h1>${esc(c.name)}</h1>
    <p class="lead">${esc(c.description)}</p>
    <p>${esc(c.intro)}</p>
    <div class="button-row">
      <a class="btn btn-primary" href="#busca">${icon('search')}Buscar em ${esc(c.name.toLowerCase())}</a>
      ${btnWa(`Olá, equipe Jund-Rol! Gostaria de consultar ${c.name.toLowerCase()}.`, 'Consultar pelo WhatsApp', 'btn-wa-outline')}
    </div>
  </div>
  <div class="category-side">
    <div class="category-media"><img src="/assets/${c.image}" alt="Imagem ilustrativa da linha ${esc(c.name)}" decoding="async"></div>
    <div class="help-box">
      <h2 class="h4">Para agilizar a consulta, informe:</h2>
      <ul class="check-list">${c.questions.map(q => `<li>${icon('check')}${esc(q)}</li>`).join('')}</ul>
      ${catBrands.length ? `<p class="small">Marcas nesta linha: ${catBrands.map(b => brandBySlug.get(b) ? `<a href="/marcas/#${b.toLowerCase()}">${esc(b)}</a>` : esc(b)).join(', ')}.</p>` : ''}
      ${docs.length ? `<p class="small">No catálogo: ${docs.map(n => `<a href="/catalogo/?pagina=${n}">pág. ${n} (${esc(pageTitle(n))})</a>`).join(', ')}.</p>` : ''}
    </div>
  </div>
</section>
${catalogueBrowser({ category: c })}
${finalCta(`Consulte ${c.name.toLowerCase()} com a equipe`, 'Adicione os itens à lista ou descreva a peça com código, medidas e aplicação. Preço, disponibilidade e prazo são confirmados no atendimento.')}`
  });
}

/* ---------- Product pages ---------- */
for (const p of products) {
  const c = catById.get(p.category);
  const pages = docPages(p);
  const siblings = products.filter(o => o.id !== p.id && o.category === p.category && o.family === p.family).slice(0, 3);
  const related = siblings.length ? siblings : products.filter(o => o.id !== p.id && o.category === p.category).slice(0, 3);
  const specs = [['Linha', c.name], ['Família', p.family], ...(p.brand ? [['Marca', p.brand]] : []),
    ...p.specs.filter(([k]) => !['Grupo', 'Família', 'Linha'].includes(k))];
  const crumbs = [['Início', '/'], ['Produtos', '/produtos/'], [c.name, `/produtos/${c.id}/`], [p.name, `/produto/${p.id}/`]];
  const waText = `Olá, equipe Jund-Rol! Gostaria de consultar preço e disponibilidade de: ${p.name}${p.brand ? ` (${p.brand})` : ''}.\nCódigo/medidas: `;
  page({
    url: `/produto/${p.id}/`, current: '/produtos/',
    title: `${p.name}${p.brand ? ` ${p.brand}` : ''}`,
    description: `${p.description} Linha ${c.name}. Consulte preço e disponibilidade com a Jund-Rol.`.slice(0, 300),
    image: `/assets/${p.image}`,
    ld: [crumbsLd(crumbs)],
    body: `${breadcrumb(crumbs)}
<article class="product-detail wrap">
  <div class="detail-media">
    <div class="detail-image">${productImg(p, 'eager')}</div>
    <p class="small">Imagem ilustrativa da linha ${esc(c.name)}. Modelo, dimensões e acabamento variam conforme a referência.</p>
  </div>
  <div class="detail-info">
    <p class="product-meta"><a href="/produtos/${c.id}/">${esc(c.name)}</a>${p.brand ? `<a class="brand-tag" href="/marcas/#${p.brand.toLowerCase()}">${esc(p.brand)}</a>` : ''}</p>
    <h1>${esc(p.name)}</h1>
    <p class="lead">${esc(p.description)}</p>
    <dl class="spec-list">${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${p.references?.length ? `<div class="refs"><h2 class="h5">Séries e referências</h2><ul class="ref-chips">${p.references.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : ''}
    <div class="order-box">
      <div class="field field-qty">
        <label for="qtd">Quantidade</label>
        <div class="stepper" data-stepper>
          <button type="button" data-step="-1" aria-label="Diminuir quantidade">${icon('minus')}</button>
          <input id="qtd" type="number" inputmode="numeric" min="1" max="9999" value="1">
          <button type="button" data-step="1" aria-label="Aumentar quantidade">${icon('plus')}</button>
        </div>
      </div>
      <button class="btn btn-primary btn-lg" type="button" data-add="${p.id}" data-qty-from="qtd">${icon('plus')}Adicionar ao orçamento</button>
      <a class="btn btn-wa btn-lg" href="${waLink(waText)}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}Consultar disponibilidade e preço</a>
      <p class="small">Preço, disponibilidade e prazo são confirmados pela equipe. Adicionar à lista não gera pedido.</p>
    </div>
  </div>
</article>
<section class="wrap detail-extra">
  <div class="help-box">
    <h2 class="h4">Antes de consultar, separe:</h2>
    <ul class="check-list">${c.questions.map(q => `<li>${icon('check')}${esc(q)}</li>`).join('')}</ul>
    <p class="small">Tem uma foto da peça? <a href="${waLink(`Olá, equipe Jund-Rol! Vou enviar foto de uma peça da linha ${c.name}.`)}" target="_blank" rel="noopener" data-track="whatsapp_click">Envie pelo WhatsApp</a>.</p>
  </div>
  <div class="help-box">
    <h2 class="h4">Documentação</h2>
    <ul class="doc-list">
      ${pages.map(n => `<li><a href="/catalogo/?pagina=${n}">${icon('book')}Catálogo, página ${n}: ${esc(pageTitle(n))}</a></li>`).join('')}
      <li><a href="/assets/catalogo-jundrol.pdf" download data-track="catalog_download">${icon('download')}Catálogo completo em PDF (${PDF_MB} MB)</a></li>
      ${p.brand && brandBySlug.get(p.brand) ? `<li><a href="/marcas/#${p.brand.toLowerCase()}">${icon('shield')}Sobre a marca ${esc(p.brand)} na Jund-Rol</a></li>` : ''}
    </ul>
  </div>
</section>
${related.length ? `<section class="wrap related" aria-labelledby="rel-titulo">
  <div class="section-head compact"><h2 id="rel-titulo">Na mesma linha</h2><a class="link-arrow" href="/produtos/${c.id}/">Ver todos em ${esc(c.name)}${icon('arrow')}</a></div>
  <div class="product-grid">${related.map(o => productCard(o)).join('')}</div>
</section>` : ''}
${finalCta()}`
  });
}

/* ---------- Brands ---------- */
const EXCLUSIVE = new Set(['OPTIBELT', 'FRM']);
page({
  url: '/marcas/', current: '/marcas/',
  title: 'Marcas: NSK, IKO, FRM, Optibelt, HIWIN e outras',
  description: 'Conheça as marcas presentes no fornecimento da Jund-Rol: NSK, BRM, IKO, FRM, Optibelt, Rocol, LPS, Magnaflux e HIWIN. Acesse as linhas de cada marca.',
  ld: [crumbsLd([['Início', '/'], ['Marcas', '/marcas/']])],
  body: `${breadcrumb([['Início', '/'], ['Marcas', '/marcas/']])}
<section class="page-head wrap">
  <h1>Marcas e procedência</h1>
  <p>Estas são as marcas que fazem parte do fornecimento da Jund-Rol e as linhas em que aparecem no site. Escolha uma marca para ver as famílias cadastradas.</p>
</section>
<section class="wrap brand-grid">
${brands.map(b => {
    const n = products.filter(p => p.brand === b.name).length;
    const cat = catById.get(b.category);
    return `<article class="brand-card" id="${b.slug}">
  <div class="brand-logo"><img src="/assets/${b.image}" alt="${esc(b.name)}" loading="lazy" decoding="async"></div>
  <h2>${esc(b.name === b.name.toUpperCase() && b.name.length > 4 ? b.name[0] + b.name.slice(1).toLowerCase() : b.name)}</h2>
  <p>${esc(b.line)} · linha ${esc(cat.name)}</p>
  ${EXCLUSIVE.has(b.name) ? '<p class="badge">Representação com exclusividade regional, conforme o catálogo Jund-Rol</p>' : ''}
  <a class="link-arrow" href="/produtos/${b.category}/?marca=${encodeURIComponent(b.name)}">${n ? plural(n, 'família cadastrada', 'famílias cadastradas') : 'Ver linha'}${icon('arrow')}</a>
</article>`;
  }).join('\n')}
</section>
<section class="wrap note-box">
  <p>O catálogo da Jund-Rol também apresenta linhas da marca Thompson (rolos cilíndricos para roldanas, rolos cruzados e linha de precisão). Se você usa outra marca, envie o código: a equipe consulta a equivalência entre fabricantes.</p>
  <p class="small">Marcas e logotipos pertencem aos respectivos titulares. Modelos, referências e disponibilidade são confirmados no atendimento.</p>
</section>
${finalCta()}`
});

/* ---------- Catalogue ---------- */
page({
  url: '/catalogo/', current: '/catalogo/',
  title: 'Catálogo de produtos online e em PDF',
  description: `Folheie as ${docIndex.length} páginas do catálogo Jund-Rol, pesquise códigos e séries (NAS, CRB, SPA, HTD, UCP) ou baixe o PDF de ${PDF_MB} MB.`,
  ld: [crumbsLd([['Início', '/'], ['Catálogo', '/catalogo/']])],
  body: `${breadcrumb([['Início', '/'], ['Catálogo', '/catalogo/']])}
<section class="page-head wrap">
  <h1>Catálogo de produtos</h1>
  <p>Pesquise um código ou série, folheie as páginas no navegador ou baixe o arquivo completo.</p>
  <div class="catalog-actions">
    <a class="action-card" href="#leitor">${icon('book')}<span><strong>Consultar online</strong><small>${docIndex.length} páginas com busca por código</small></span></a>
    <a class="action-card" href="/assets/catalogo-jundrol.pdf" download data-track="catalog_download">${icon('download')}<span><strong>Baixar PDF</strong><small>Arquivo de ${PDF_MB} MB</small></span></a>
  </div>
</section>
<section class="wrap reader" id="leitor" data-reader aria-labelledby="leitor-titulo">
  <h2 id="leitor-titulo" class="sr-only">Leitor do catálogo</h2>
  <div class="reader-side">
    <form class="field" role="search" data-doc-search>
      <label for="doc-q">Buscar código, série ou termo</label>
      <div class="input-icon">${icon('search')}<input id="doc-q" type="search" maxlength="120" placeholder="Ex.: NAS 5010, CRB, Poly-V"></div>
    </form>
    <div class="chips">${['NAS 5010', 'CRB', 'SPA', 'HTD', 'Pillow Block', 'Rótula'].map(t => `<button type="button" class="chip" data-doc-term="${t}">${t}</button>`).join('')}</div>
    <p class="results-status" data-doc-status role="status" aria-live="polite">Selecione uma página ou pesquise um termo.</p>
    <ol class="doc-toc" data-doc-results>
      ${docIndex.map(d => `<li><button type="button" data-doc-page="${d.number}"><span>${d.number}</span>${esc(d.title)}</button></li>`).join('')}
    </ol>
  </div>
  <div class="reader-main">
    <div class="reader-toolbar">
      <button class="btn btn-ghost btn-small" type="button" data-doc-step="-1">${icon('chevron', 'flip')}<span>Anterior</span></button>
      <label class="sr-only" for="doc-page">Página</label>
      <select id="doc-page" data-doc-select>${docIndex.map(d => `<option value="${d.number}">Página ${d.number} de ${docIndex.length} · ${esc(d.title)}</option>`).join('')}</select>
      <button class="btn btn-ghost btn-small" type="button" data-doc-step="1"><span>Próxima</span>${icon('chevron')}</button>
    </div>
    <a class="reader-page" href="/assets/catalogo-jundrol.pdf#page=1" target="_blank" rel="noopener" data-doc-link>
      <img src="/assets/catalogo-p01.webp" alt="Catálogo Jund-Rol, página 1 de ${docIndex.length}" width="999" height="1414" data-doc-img>
    </a>
    <div class="reader-foot">
      <a class="link-arrow" href="/assets/catalogo-jundrol.pdf#page=1" target="_blank" rel="noopener" data-doc-link>Abrir esta página no PDF${icon('external')}</a>
      <a class="btn btn-primary" href="/orcamento/" data-doc-quote>${icon('plus')}Consultar item desta página</a>
    </div>
  </div>
</section>
<section class="section wrap videos" aria-labelledby="videos-titulo">
  <div class="section-head compact"><div><p class="eyebrow">Conteúdo técnico</p><h2 id="videos-titulo">Vídeos de fabricação NSK</h2></div><p>Conteúdo do canal oficial da NSK Europe. O player do YouTube só carrega quando você escolhe assistir.</p></div>
  <ul class="video-grid">${VIDEOS.map(v => `<li><button type="button" class="video-card" data-video="${v.id}" data-title="${esc(v.title)}">
    <span class="video-thumb"><img src="/assets/video-${v.id}.jpg" alt="" loading="lazy" decoding="async"><span class="play">${icon('play')}</span></span>
    <strong>${esc(v.title)}</strong><span>${esc(v.text)}</span></button></li>`).join('')}</ul>
  <dialog class="video-dialog" data-video-dialog aria-labelledby="video-dialog-title">
    <div class="video-dialog-head"><h3 id="video-dialog-title"></h3><button type="button" class="icon-btn" data-video-close aria-label="Fechar vídeo">${icon('close')}</button></div>
    <div class="video-frame" data-video-frame></div>
    <a class="link-arrow" data-video-source href="#" target="_blank" rel="noopener">Abrir no YouTube${icon('external')}</a>
  </dialog>
</section>
${finalCta()}`
});

/* ---------- Company ---------- */
page({
  url: '/empresa/', current: '/empresa/',
  title: 'Empresa: distribuidora de componentes industriais desde 1988',
  description: 'Conheça a Jund-Rol Rolamentos: desde 1988 em Jundiaí, com rolamentos, mancais, correias e componentes industriais, frota própria e atendimento em todo o Brasil.',
  ld: [orgLd, crumbsLd([['Início', '/'], ['Empresa', '/empresa/']])],
  body: `${breadcrumb([['Início', '/'], ['Empresa', '/empresa/']])}
<section class="page-head wrap">
  <h1>Desde 1988 ao lado da manutenção industrial.</h1>
  <p>A Jund-Rol é uma distribuidora de rolamentos e componentes industriais em Jundiaí, SP. Atendemos compradores, equipes de manutenção, engenheiros e oficinas em todo o Brasil.</p>
</section>
<section class="wrap about-hero">
  <figure><img src="/assets/empresa.webp" alt="Fachada da Jund-Rol em Vila Vianelo, Jundiaí" width="1200" height="869" decoding="async"><figcaption>Rua Fortunato Mori, 502 · Vila Vianelo, Jundiaí</figcaption></figure>
  <dl class="facts facts-column">
    <div><dt>1988</dt><dd>início das atividades em Jundiaí</dd></div>
    <div><dt>15 mil</dt><dd>itens em estoque, segundo o catálogo da empresa</dd></div>
    <div><dt>11 linhas</dt><dd>e ${catalogueTotal} famílias e séries organizadas no site</dd></div>
    <div><dt>${brands.length} marcas</dt><dd>no fornecimento, com representação regional exclusiva de Optibelt e FRM, conforme o catálogo</dd></div>
  </dl>
</section>
<section class="section wrap two-col">
  <div>
    <h2>Nossa história</h2>
    <p>A Jund-Rol nasceu em 1988 para abastecer a indústria de Jundiaí e região com rolamentos e componentes de reposição. Com o tempo, a linha cresceu para mancais, correias, acoplamentos, vedações, lubrificantes, movimentação linear e itens de fixação.</p>
    <p>O trabalho continua o mesmo: ajudar quem cuida da manutenção a encontrar o componente certo. A equipe identifica a peça pelo código, pelas medidas ou por uma foto e cruza referências entre fabricantes quando é preciso encontrar um equivalente.</p>
  </div>
  <figure class="photo-framed"><img src="/assets/empresa-interior.webp" alt="Interior da Jund-Rol e organização dos componentes" width="1200" height="744" loading="lazy" decoding="async"></figure>
</section>
<section class="section band-soft">
  <div class="wrap">
    <h2>Como atendemos</h2>
    <ul class="why-grid">
      <li>${icon('tag')}<h3>Consulta técnica</h3><p>Identificação por código, medida, desenho ou foto, com cruzamento de referências entre marcas.</p></li>
      <li>${icon('grid')}<h3>Linhas completas</h3><p>Rolamentos, mancais, correias, acoplamentos, vedações, lubrificantes, movimentação linear, esferas, adesivos e buchas.</p></li>
      <li>${icon('truck')}<h3>Entrega</h3><p>Frota própria e frete grátis para Jundiaí, conforme condições. Para outras regiões, consulte frete e prazo.</p></li>
      <li>${icon('users')}<h3>Treinamentos AIP</h3><p>Treinamentos gratuitos com equipe especializada e vans equipadas, sujeitos a condições e disponibilidade.</p></li>
    </ul>
  </div>
</section>
${brandStrip()}
${finalCta()}`
});

/* ---------- Training ---------- */
page({
  url: '/treinamentos/', current: '/treinamentos/',
  title: 'Treinamentos gratuitos AIP',
  description: 'A Jund-Rol oferece treinamentos gratuitos AIP para equipes de manutenção, com equipe especializada e vans equipadas. Consulte condições e disponibilidade.',
  ld: [crumbsLd([['Início', '/'], ['Treinamentos AIP', '/treinamentos/']])],
  body: `${breadcrumb([['Início', '/'], ['Treinamentos AIP', '/treinamentos/']])}
<section class="page-head wrap">
  <h1>Treinamentos gratuitos AIP</h1>
  <p>Conhecimento técnico aplicado à manutenção, levado até a sua empresa por uma equipe especializada, com vans equipadas para treinamento.</p>
  <div class="button-row">
    ${btnWa('Olá, equipe Jund-Rol! Gostaria de consultar os treinamentos AIP.\nEmpresa: \nCidade: \nTemas de interesse: \nNúmero de participantes: ', 'Consultar condições e disponibilidade', 'btn-lg')}
  </div>
</section>
<section class="section wrap three-col">
  <div class="info-card"><h2 class="h3">A proposta</h2><p>Aproximar as equipes de manutenção do conhecimento técnico sobre os componentes que usam no dia a dia, com treinamento presencial na empresa.</p></div>
  <div class="info-card"><h2 class="h3">Para quem</h2><p>Técnicos, mecânicos, lubrificadores, planejadores e responsáveis pela manutenção industrial que trabalham com rolamentos, transmissão e lubrificação.</p></div>
  <div class="info-card"><h2 class="h3">Como consultar</h2><p>Envie empresa, cidade, temas de interesse e número de participantes. A equipe informa as opções, as condições de participação e as datas disponíveis.</p></div>
</section>
<section class="wrap note-box">
  <p><strong>Treinamentos gratuitos, sujeitos a condições e disponibilidade.</strong> A consulta não representa inscrição ou reserva de data. Formato, conteúdo e agenda são confirmados diretamente no atendimento.</p>
  <p class="small">Também é possível falar pelo telefone <a href="${PHONE1.href}" data-track="phone_click">${PHONE1.label}</a> ou pelo e-mail <a href="mailto:${C.emails[0]}" data-track="email_click">${C.emails[0]}</a>.</p>
</section>
${finalCta('Sua equipe também precisa de componentes?', 'Monte a lista de orçamento com os itens do catálogo ou descreva as peças que precisa repor.')}`
});

/* ---------- Quote ---------- */
page({
  url: '/orcamento/', current: '/orcamento/', bodyClass: 'quote-page',
  title: 'Solicitar orçamento pelo WhatsApp',
  description: 'Monte sua lista de componentes, informe código, medidas e aplicação e continue pelo WhatsApp com a mensagem organizada para a equipe Jund-Rol.',
  ld: [crumbsLd([['Início', '/'], ['Solicitar orçamento', '/orcamento/']])],
  body: `${breadcrumb([['Início', '/'], ['Solicitar orçamento', '/orcamento/']])}
<section class="page-head wrap">
  <h1>Solicitar orçamento</h1>
  <p>Reúna os componentes, informe o que você já sabe sobre cada peça e revise a mensagem. No final, o WhatsApp abre com tudo organizado para você enviar à equipe.</p>
</section>
<div class="wrap quote-layout" data-quote-app>
  <div class="quote-main">
    <section class="quote-step" aria-labelledby="passo1">
      <div class="step-head"><span class="step-n">1</span><h2 id="passo1">Itens para consulta</h2></div>
      <div data-quote-loading class="loading">Carregando sua lista…</div>
      <ul class="quote-items" data-quote-products aria-label="Itens do catálogo"></ul>
      <ul class="quote-items" data-quote-custom aria-label="Peças informadas por você"></ul>
      <div class="quote-empty" data-quote-empty hidden>
        <p><strong>Sua lista está vazia.</strong> Busque no catálogo ou descreva abaixo a peça que você procura. Não precisa saber todos os detalhes para começar.</p>
      </div>
      <p class="field-error" data-error-for="items" role="alert" hidden></p>
      <div class="button-row">
        <button class="btn btn-outline" type="button" data-add-custom>${icon('plus')}Adicionar peça não encontrada</button>
        <a class="btn btn-ghost" href="/produtos/#busca">${icon('search')}Buscar no catálogo</a>
      </div>
    </section>
    <form class="quote-step" data-quote-form novalidate aria-labelledby="passo2">
      <div class="step-head"><span class="step-n">2</span><h2 id="passo2">Seus dados para retorno</h2></div>
      <p class="small">Apenas nome e um telefone ou e-mail são obrigatórios.</p>
      <div class="field-row">
        <div class="field"><label for="c-name">Nome <span class="req">obrigatório</span></label><input id="c-name" name="name" autocomplete="name" maxlength="120" required aria-describedby="err-name"><p class="field-error" id="err-name" data-error-for="name" hidden></p></div>
        <div class="field"><label for="c-contact">Telefone ou e-mail <span class="req">obrigatório</span></label><input id="c-contact" name="contact" autocomplete="tel" maxlength="150" required aria-describedby="hint-contact err-contact"><p class="hint" id="hint-contact">Telefone com DDD ou e-mail.</p><p class="field-error" id="err-contact" data-error-for="contact" hidden></p></div>
      </div>
      <div class="field-row">
        <div class="field"><label for="c-company">Empresa <span class="opt">opcional</span></label><input id="c-company" name="company" autocomplete="organization" maxlength="150"></div>
        <div class="field"><label for="c-city">Cidade/UF <span class="opt">opcional</span></label><input id="c-city" name="city" autocomplete="address-level2" maxlength="80" placeholder="Para consultar frete e prazo"></div>
      </div>
      <div class="field"><label for="c-notes">Observações gerais <span class="opt">opcional</span></label><textarea id="c-notes" name="notes" rows="3" maxlength="1000" placeholder="Prazo desejado, urgência, forma de entrega…"></textarea></div>
      <label class="check"><input type="checkbox" name="hasPhotos"> Tenho fotos ou documentos da peça para enviar na conversa</label>
      <div class="info-inline">${icon('camera')}<p>Fotos e documentos são enviados <strong>direto na conversa do WhatsApp</strong>, depois que ela abrir.</p></div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Revisar mensagem${icon('arrow')}</button>
    </form>
    <section class="quote-step review" data-review hidden tabindex="-1" aria-labelledby="passo3">
      <div class="step-head"><span class="step-n">3</span><h2 id="passo3">Revise e continue pelo WhatsApp</h2></div>
      <p>Esta é a mensagem que será aberta no WhatsApp para o número ${WA_LABEL}. Você ainda poderá editar antes de enviar.</p>
      <pre class="message-preview" data-message></pre>
      <div class="button-row">
        <a class="btn btn-wa btn-lg" href="#" target="_blank" rel="noopener" data-send>${icon('whatsapp')}Continuar pelo WhatsApp</a>
        <button class="btn btn-ghost" type="button" data-edit>${icon('edit')}Editar informações</button>
        <button class="btn btn-ghost" type="button" data-copy>${icon('copy')}Copiar mensagem</button>
      </div>
      <div class="after-send" data-after-send hidden role="status">
        <p><strong>O WhatsApp foi aberto em outra aba ou aplicativo.</strong> Para concluir, envie a mensagem na conversa. Se ela não abriu, <a href="#" data-send-again target="_blank" rel="noopener">tente novamente</a> ou copie a mensagem e envie para ${WA_LABEL}.</p>
        <button class="btn btn-ghost btn-small" type="button" data-clear-quote>Limpar lista depois de enviar</button>
      </div>
    </section>
  </div>
  <aside class="quote-aside">
    <h2 class="h4">Como funciona</h2>
    <ol class="steps-mini">
      <li>Adicione componentes do catálogo ou descreva a peça.</li>
      <li>Informe nome e contato para retorno.</li>
      <li>Revise e continue pelo WhatsApp. A equipe confirma preço, disponibilidade e prazo.</li>
    </ol>
    <p class="small">A lista fica salva neste navegador enquanto você navega. Nome e contato não são armazenados.</p>
    <div class="aside-contact">
      <p class="small">Prefere falar agora?</p>
      <a href="https://wa.me/${WA}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}${WA_LABEL}</a>
      <a href="${PHONE1.href}" data-track="phone_click">${icon('phone')}${PHONE1.label}</a>
      <a href="mailto:${C.emails[0]}" data-track="email_click">${icon('mail')}${C.emails[0]}</a>
    </div>
  </aside>
</div>
<template id="custom-item-tpl">
  <li class="custom-item">
    <fieldset>
      <legend>Peça informada</legend>
      <div class="field"><label>Descrição da peça <span class="opt">o que você souber</span></label><input data-f="description" maxlength="200" placeholder="Ex.: rolamento do motor da esteira"></div>
      <div class="field-row three">
        <div class="field"><label>Código ou referência</label><input data-f="code" maxlength="150" placeholder="Gravado na peça"></div>
        <div class="field"><label>Medidas</label><input data-f="measures" maxlength="200" placeholder="Ex.: 25 × 52 × 15 mm"></div>
        <div class="field field-qty"><label>Quantidade</label><input data-f="qty" type="number" inputmode="numeric" min="1" max="9999" value="1"></div>
      </div>
      <div class="field"><label>Aplicação</label><input data-f="application" maxlength="300" placeholder="Equipamento e condição de uso"></div>
      <button type="button" class="btn btn-ghost btn-small" data-remove-custom>${icon('trash')}Remover peça</button>
    </fieldset>
  </li>
</template>`
});

/* ---------- Contact ---------- */
page({
  url: '/contato/', current: '/contato/',
  title: 'Contato: WhatsApp, telefones e endereço em Jundiaí',
  description: `Fale com a Jund-Rol pelo WhatsApp ${WA_LABEL}, telefones ${C.phone} e ${C.phone2} ou e-mail. ${C.address}, Vila Vianelo, Jundiaí, SP.`,
  ld: [orgLd, crumbsLd([['Início', '/'], ['Contato', '/contato/']])],
  body: `${breadcrumb([['Início', '/'], ['Contato', '/contato/']])}
<section class="page-head wrap">
  <h1>Contato</h1>
  <p>Fale com a equipe comercial pelo canal mais prático para você. Para consultar peças, envie código, medidas ou foto.</p>
</section>
<section class="wrap contact-grid">
  <div class="contact-cards">
    <article class="contact-card wa">
      <h2 class="h4">${icon('whatsapp')}WhatsApp</h2>
      <a class="contact-big" href="https://wa.me/${WA}" target="_blank" rel="noopener" data-track="whatsapp_click">${WA_LABEL}</a>
      <p>Envie o código, as medidas ou fotos da peça.</p>
    </article>
    <article class="contact-card">
      <h2 class="h4">${icon('phone')}Telefones</h2>
      <a class="contact-big" href="${PHONE1.href}" data-track="phone_click">${PHONE1.label}</a>
      <a class="contact-big" href="${PHONE2.href}" data-track="phone_click">${PHONE2.label}</a>
    </article>
    <article class="contact-card">
      <h2 class="h4">${icon('mail')}E-mail</h2>
      ${C.emails.map(e => `<a class="contact-mail" href="mailto:${e}" data-track="email_click">${e}</a>`).join('')}
      <p>Para listas maiores, desenhos e documentos.</p>
    </article>
    <article class="contact-card">
      <h2 class="h4">${icon('pin')}Endereço</h2>
      <address>${esc(C.address)}<br>${esc(C.district)}<br>CEP ${C.postalCode}</address>
      <div class="button-row"><a class="btn btn-outline btn-small" href="${MAPS_ROUTE}" target="_blank" rel="noopener">Como chegar${icon('external')}</a><a class="btn btn-ghost btn-small" href="${MAPS_SEARCH}" target="_blank" rel="noopener">Abrir no Google Maps</a></div>
      <p class="small">Confirme o horário de atendimento antes da visita.</p>
    </article>
  </div>
  <div class="contact-side">
    <div class="map-box" data-map>
      <div class="map-placeholder" data-map-placeholder>
        ${icon('pin')}
        <p><strong>Jund-Rol Rolamentos</strong><br>${esc(C.address)} · Vila Vianelo, Jundiaí</p>
        <button class="btn btn-primary btn-small" type="button" data-load-map>Carregar mapa</button>
        <p class="small">O mapa é carregado do Google Maps apenas se você clicar.</p>
      </div>
    </div>
    <figure class="photo-framed"><img src="/assets/empresa.webp" alt="Fachada da Jund-Rol na Rua Fortunato Mori" width="1200" height="869" loading="lazy" decoding="async"></figure>
  </div>
</section>
<section class="wrap note-box">
  <h2 class="h4">Entregas</h2>
  <p>Atendemos todo o Brasil. Para Jundiaí, a Jund-Rol oferece frete grátis, conforme condições comerciais. Para outras regiões, informe a cidade no pedido de orçamento para consultar frete e prazo.</p>
</section>
${finalCta()}`
});

/* ---------- Privacy ---------- */
page({
  url: '/privacidade/', current: '',
  title: 'Política de privacidade',
  description: 'Como o site da Jund-Rol usa os dados da lista de orçamento, do envio pelo WhatsApp, dos mapas e vídeos e da medição de cliques.',
  body: `${breadcrumb([['Início', '/'], ['Política de privacidade', '/privacidade/']])}
<section class="page-head wrap"><h1>Política de privacidade</h1><p>Atualizada em 22 de outubro de 2026.</p></section>
<article class="wrap legal">
<p>Esta política descreve o tratamento de dados nas funcionalidades do site da ${esc(C.name)}, localizada na ${esc(ADDRESS_LINE)}.</p>
<h2>Informações usadas na solicitação de orçamento</h2>
<p>O formulário pede nome e um telefone ou e-mail. Empresa, cidade, observações e os dados das peças (descrição, código, medidas, aplicação e quantidade) são opcionais. Essas informações servem para responder à consulta comercial. Não inclua dados sensíveis ou de terceiros.</p>
<h2>Envio pelo WhatsApp</h2>
<p>O site monta uma mensagem e abre o WhatsApp no número ${WA_LABEL}. A solicitação só é enviada quando você confirma o envio na conversa. O site não transmite o formulário para um servidor próprio e não confirma o recebimento. Fotos e documentos podem ser enviados diretamente na conversa. O uso do WhatsApp segue as políticas da plataforma.</p>
<h2>Armazenamento no navegador</h2>
<p>Os itens da lista de orçamento (produtos, peças descritas e quantidades) ficam no armazenamento local do seu navegador para que a lista seja mantida durante a navegação e entre visitas. Nome, telefone, e-mail, empresa e observações não são gravados. Você pode apagar a lista pelo botão “Limpar lista” na página de orçamento ou pelas configurações do navegador.</p>
<h2>Mapa, rotas e vídeos</h2>
<p>Links de rota abrem o Google Maps. O mapa incorporado só se conecta ao Google quando você clica em “Carregar mapa”. Os vídeos técnicos só carregam o player do YouTube (modo de privacidade aprimorada) quando você escolhe assistir.</p>
<h2>Medição de cliques</h2>
<p>O site registra eventos de navegação, como clique no WhatsApp, início do orçamento e revisão da mensagem, sem incluir o conteúdo digitado. Esses eventos ficam disponíveis no navegador para uma ferramenta de medição, que só deve ser ativada após atualização desta política. A plataforma de hospedagem pode tratar dados técnicos de acesso, como endereço IP, para operar e proteger o serviço.</p>
<h2>Seus direitos</h2>
<p>Para solicitar acesso, correção ou eliminação de dados, ou exercer outros direitos previstos na Lei Geral de Proteção de Dados, fale com a Jund-Rol pelo WhatsApp ${WA_LABEL}, pelo telefone ${C.phone} ou pelo e-mail <a href="mailto:${C.emails[1]}">${C.emails[1]}</a>.</p>
</article>`
});

/* ---------- 404 ---------- */
page({
  url: '/404.html', current: '',
  title: 'Página não encontrada',
  description: 'A página procurada não foi encontrada no site da Jund-Rol.',
  body: `<section class="page-head wrap error-page">
  <p class="eyebrow">Erro 404</p>
  <h1>Não encontramos esta página.</h1>
  <p>O endereço pode ter mudado. Busque o produto pelo nome ou código, ou fale com a equipe.</p>
  <form class="quick-search" action="/produtos/" role="search">
    <label for="nf-q" class="sr-only">Buscar produto</label>
    <div class="input-icon">${icon('search')}<input id="nf-q" name="q" type="search" placeholder="Nome, código ou referência"></div>
    <button class="btn btn-primary" type="submit">Buscar</button>
  </form>
  <div class="button-row"><a class="btn btn-ghost" href="/">Página inicial</a><a class="btn btn-ghost" href="/produtos/">Todos os produtos</a>${btnWa('Olá, equipe Jund-Rol! Não encontrei uma página no site.', 'Falar no WhatsApp')}</div>
</section>`
});

/* ---------- SEO files ---------- */
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Gerado: ${sitemap.length} páginas, ${products.length} produtos, ${categories.length} linhas.`);
