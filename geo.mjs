// geo.mjs: SEO técnico e GEO (buscadores com IA). Roda por último no build.sh, depois do seo.mjs,
// e só mexe no <head> e no robots.txt: nada de texto visível, layout ou URL muda.
// 1. robots.txt: libera os robôs de busca (Google, Bing, ChatGPT, Perplexity, Claude).
//    Robôs de treinamento de IA (GPTBot, Google-Extended, ClaudeBot etc.) continuam como estavam: regra geral.
// 2. Dados estruturados JSON-LD com identificadores fixos:
//    https://jundrol.com.br/#empresa (LocalBusiness), /#site (WebSite), <url>#webpage, <url>#breadcrumb,
//    /marcas/<marca>/#marca (Brand) e <url>#lista (ItemList).
//    Sem Product, Offer, preço, estoque ou avaliações: as páginas do site são famílias e linhas, não itens à venda.
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://jundrol.com.br';
const ORG = ORIGIN + '/#empresa';
const SITE_ID = ORIGIN + '/#site';

// ---------- dados da empresa (só o que está no site ou no Perfil da Empresa no Google) ----------
const EMPRESA = {
  '@type': 'LocalBusiness',
  '@id': ORG,
  name: 'Jund-Rol Rolamentos',
  alternateName: ['JUND-ROL', 'Jund-Rol'],
  legalName: 'JUND-ROL ROLAMENTOS E SUPRIMENTOS INDUSTRIAIS LTDA', // confirmada por Rogerio em 2026-12-18
  url: ORIGIN + '/',
  logo: { '@type': 'ImageObject', '@id': ORIGIN + '/#logo', url: ORIGIN + '/assets/logo.png', width: 157, height: 76, caption: 'Jund-Rol Rolamentos' },
  image: [ORIGIN + '/assets/empresa.webp', ORIGIN + '/assets/og-jundrol.png'],
  description: 'Distribuidora de rolamentos e componentes industriais em Jundiaí (SP) desde 1988: rolamentos, mancais, correias, acoplamentos, vedações, lubrificantes e movimentação linear.',
  foundingDate: '1988',
  email: 'vendas@jundrol.com.br',
  telephone: '+55-11-3308-5800',
  address: { '@type': 'PostalAddress', streetAddress: 'Rua Fortunato Mori, 502 - Vila Vianelo', addressLocality: 'Jundiaí', addressRegion: 'SP', postalCode: '13207-150', addressCountry: 'BR' },
  hasMap: 'https://www.google.com/maps/dir/?api=1&destination=Rua%20Fortunato%20Mori%2C%20502%2C%20Vila%20Vianelo%2C%20Jundia%C3%AD%20-%20SP%2C%2013207-150',
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:30' }],
  // Entrega própria em Jundiaí, Campinas e região; resto do Brasil por Correios e transportadoras (/area-de-atendimento/).
  areaServed: [
    { '@type': 'City', name: 'Jundiaí' },
    { '@type': 'City', name: 'Campinas' },
    { '@type': 'State', name: 'São Paulo' },
    { '@type': 'Country', name: 'Brasil' }
  ],
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'sales', telephone: '+55-11-3308-5800', areaServed: 'BR', availableLanguage: 'Portuguese' },
    { '@type': 'ContactPoint', contactType: 'sales', telephone: '+55-11-4521-5022', areaServed: 'BR', availableLanguage: 'Portuguese' },
    { '@type': 'ContactPoint', contactType: 'sales', name: 'WhatsApp', telephone: '+55-11-99604-1937', url: 'https://wa.me/5511996041937', areaServed: 'BR', availableLanguage: 'Portuguese' }
  ],
  sameAs: ['https://www.instagram.com/jundrol/', 'https://br.linkedin.com/company/jundrol-rolamentos'],
  knowsAbout: ['Rolamentos industriais', 'Rolamentos de precisão', 'Mancais', 'Correias industriais', 'Acoplamentos', 'Retentores e vedações', 'Graxas e lubrificantes industriais', 'Guias lineares', 'Patins e trilhos de guias lineares', 'Fusos de esferas', 'Automação industrial']
};

const WEBSITE = {
  '@type': 'WebSite', '@id': SITE_ID, name: 'Jund-Rol Rolamentos', alternateName: 'JUND-ROL', url: ORIGIN + '/',
  inLanguage: 'pt-BR', publisher: { '@id': ORG },
  potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: ORIGIN + '/produtos/?q={q}' }, 'query-input': 'required name=q' }
};

// ---------- helpers ----------
const json = o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;
const LD = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const decode = s => String(s).replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }[e]));
const text = s => decode(String(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const meta = (h, n) => decode((h.match(new RegExp(`<meta (?:name|property)="${n}" content="([^"]*)"`)) || [])[1] || '');
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}
const pageType = u => u === '/' ? 'WebPage'
  : u === '/empresa/' ? 'AboutPage'
  : u === '/contato/' ? 'ContactPage'
  : /^\/(produtos|marcas|automacao|noticias|conteudo|catalogos)\/$/.test(u) || /^\/produtos\/[^/]+\/$/.test(u) || /^\/automacao\/[^/]+\/$/.test(u) ? 'CollectionPage'
  : 'WebPage';
const list = (url, name, items) => items.length ? {
  '@type': 'ItemList', '@id': url + '#lista', name, numberOfItems: items.length,
  itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: ORIGIN + u }))
} : null;
const uniq = a => [...new Map(a.map(x => [x[1], x])).values()];

// ---------- robots.txt ----------
// Grupos próprios para os robôs de busca deixam claro que podem ler o site público.
// Nada é bloqueado: o site não tem área administrativa nem API privada (é estático).
const BUSCA = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'DuckDuckBot', 'Applebot'];
fs.writeFileSync('dist/robots.txt',
  '# Jund-Rol Rolamentos - https://jundrol.com.br\n' +
  '# Robôs de busca (inclusive buscas com IA) podem ler todo o site público.\n' +
  BUSCA.map(b => `User-agent: ${b}`).join('\n') + '\nAllow: /\n\n' +
  '# Demais robôs\nUser-agent: *\nAllow: /\n\n' +
  `Sitemap: ${ORIGIN}/sitemap.xml\n`);

// ---------- páginas ----------
let n = 0;
const brands = [];
for (const f of walk('dist')) {
  let h = fs.readFileSync(f, 'utf8');
  const rel = '/' + path.relative('dist', f).replace(/\\/g, '/');
  if (rel === '/404.html' || /<meta name="robots" content="[^"]*noindex/.test(h)) continue;
  const u = rel.replace(/index\.html$/, '');
  const url = ORIGIN + u;
  const canonical = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (canonical !== url) continue; // páginas que apontam para outra não recebem WebPage próprio

  const blocks = [...h.matchAll(LD)].map(m => { try { return JSON.parse(m[1]); } catch { return null; } });
  const types = blocks.filter(Boolean).map(b => b['@type']);
  const title = text((h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  const desc = meta(h, 'description');
  const img = meta(h, 'og:image');
  const h1 = text((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');

  // Empresa e site: troca o LocalBusiness antigo pelo completo e enriquece o WebSite.
  h = h.replace(LD, (m, j) => {
    let d; try { d = JSON.parse(j); } catch { return m; }
    if (d['@type'] === 'LocalBusiness') return json(EMPRESA);
    if (d['@type'] === 'WebSite') return json(WEBSITE);
    if (d['@type'] === 'BreadcrumbList' && !d['@id']) return json({ '@id': url + '#breadcrumb', ...Object.fromEntries(Object.entries(d).filter(([k]) => k !== '@context')) });
    if (/^(Article|NewsArticle)$/.test(d['@type']) && !d.isPartOf) {
      const { '@context': _, ...rest } = d;
      return json({ ...rest, isPartOf: { '@id': url + '#webpage' }, publisher: rest.publisher || { '@id': ORG } });
    }
    return m;
  });
  const extra = [];
  if (u === '/' && !types.includes('WebSite')) extra.push(WEBSITE);
  if (u === '/' && !types.includes('LocalBusiness')) extra.push(EMPRESA);

  // Página de marca: entidade Brand (sem vínculo oficial declarado; só "marcas que a Jund-Rol fornece").
  let about = null, mainEntity = null;
  const marca = u.match(/^\/marcas\/([^/]+)\/$/);
  if (marca) {
    const name = h1 && h1.length < 40 ? (h1 === 'Hiwin' ? 'HIWIN' : h1) : marca[1];
    const logo = (h.match(/<img src="(\/assets\/marca-[^"]+)"/) || [])[1];
    const brand = { '@type': 'Brand', '@id': url + '#marca', name, url, ...(logo ? { logo: ORIGIN + logo } : {}) };
    extra.push(brand);
    about = { '@id': brand['@id'] };
    brands.push([name, u]);
  }

  // Listas: produtos de cada linha, marcas, linhas de automação, artigos.
  let items = [];
  if (/^\/produtos\/[^/]+\/$/.test(u)) items = [...h.matchAll(/<h3 class="product-name"><a href="([^"]+)">([\s\S]*?)<\/a>/g)].map(m => [text(m[2]), m[1]]);
  else if (u === '/produtos/') items = [...h.matchAll(/<a[^>]+href="(\/produtos\/[a-z0-9-]+\/)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => [text(m[2]), m[1]]).filter(x => x[0] && x[0].length < 60);
  else if (u === '/marcas/') items = [...h.matchAll(/<article class="brand-card"[\s\S]*?<h2>([\s\S]*?)<\/h2>[\s\S]*?href="(\/marcas\/[^"]+)"/g)].map(m => [text(m[1]), m[2]]);
  else if (u.startsWith('/automacao/')) items = [...h.matchAll(/<a class="ma-card" href="([^"]+)">[\s\S]*?<span class="ma-name">([\s\S]*?)<\/span>/g)].map(m => [text(m[2]), m[1]]).filter(x => u === '/automacao/' || x[1].startsWith(u));
  else if (u === '/conteudo/' || u === '/noticias/') items = [...h.matchAll(/<a[^>]+href="(\/(?:conteudo|noticias)\/[a-z0-9-]+\/)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => [text((m[2].match(/<(?:h[23]|span class="acard-title")[^>]*>([\s\S]*?)<\/(?:h[23]|span)>/) || [])[1] || m[2]), m[1]]).filter(x => x[0] && x[0].length > 15);
  const lista = list(url, h1 || title, uniq(items));
  if (lista) { extra.push(lista); mainEntity = { '@id': lista['@id'] }; }

  // WebPage de cada página (a de precisão NSK já tem o seu).
  if (!types.includes('WebPage')) {
    extra.push({
      '@type': pageType(u), '@id': url + '#webpage', url, name: title, ...(desc ? { description: desc } : {}),
      inLanguage: 'pt-BR', isPartOf: { '@id': SITE_ID },
      ...(u === '/' || u === '/empresa/' || u === '/contato/' || u === '/area-de-atendimento/' ? { about: { '@id': ORG } } : about ? { about } : {}),
      ...(mainEntity ? { mainEntity } : {}),
      ...(types.includes('BreadcrumbList') ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}),
      ...(img ? { primaryImageOfPage: { '@type': 'ImageObject', url: img } } : {}),
      publisher: { '@id': ORG }
    });
  }
  if (extra.length) h = h.replace('</head>', extra.map(json).join('') + '</head>');
  fs.writeFileSync(f, h);
  n++;
}

// ---------- conferência ----------
for (const f of walk('dist')) {
  const h = fs.readFileSync(f, 'utf8');
  for (const m of h.matchAll(LD)) {
    try { JSON.parse(m[1]); } catch (e) { throw new Error('geo.mjs: JSON-LD inválido em ' + f + ': ' + e.message); }
    if (/"@type":"(Product|Offer|AggregateRating|Review)"/.test(m[1])) throw new Error('geo.mjs: marcação proibida em ' + f);
  }
}
const home = fs.readFileSync('dist/index.html', 'utf8');
if (!home.includes('"@id":"https://jundrol.com.br/#empresa"') || !home.includes('"@type":"WebSite"')) throw new Error('geo.mjs: home sem empresa/site');
console.log('GEO: robots.txt com', BUSCA.length, 'robôs de busca; dados estruturados em', n, 'páginas;', brands.length, 'marcas');
