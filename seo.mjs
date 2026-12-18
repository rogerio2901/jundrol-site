// seo.mjs (Ghass SEO review 2026-11-23). Runs last in build.sh, over the finished dist/.
// 1. Old host jundrol-rolamentos.vercel.app -> https://jundrol.com.br in every page, sitemap and robots.
// 2. Share image alt/type: product photos no longer say "Logo da Jund-Rol"; og:image:type follows the file.
// 3. Home photo empresa-interior.avif gets alt text.
// 4. News: NewsArticle gets dateModified + publisher; og/Twitter tags on /noticias/ and on each article.
// 5. News listing paginated (/noticias/pagina/N/) when there are more than PER_PAGE stories.
// 6. Sitemap: news entries rebuilt from content/noticias with <lastmod>, plus listing pages.
import fs from 'node:fs';
import path from 'node:path';
const ORIGIN = 'https://jundrol.com.br';
const OLD = /https?:\/\/jundrol-rolamentos\.vercel\.app/g;
const PER_PAGE = 10;
const SITE = 'Jund-Rol Rolamentos';
const LOGO_OG = ORIGIN + '/assets/og-jundrol.png';
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = v => String(v).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const meta = (h, prop) => (h.match(new RegExp(`<meta (?:property|name)="${prop}" content="([^"]*)"`)) || [])[1];
const has = (h, prop) => new RegExp(`<meta (?:property|name)="${prop}"`).test(h);
const add = (h, tags) => tags ? h.replace('</head>', tags + '</head>') : h;
const typeOf = u => ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif' }[(u.split('?')[0].split('.').pop() || '').toLowerCase()]);
let changed = 0;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// Social tags shared by every page: twitter:* mirrors og:*, image alt/type fixed.
function social(h) {
  const img = meta(h, 'og:image');
  if (img) {
    const t = typeOf(img);
    if (t) h = h.replace(/<meta property="og:image:type" content="[^"]*">/, `<meta property="og:image:type" content="${t}">`);
    if (!img.includes('og-jundrol')) {
      const h1 = strip((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '') || meta(h, 'og:title') || SITE;
      h = h.replace(/<meta property="og:image:alt" content="Logo da Jund-Rol Rolamentos">/, `<meta property="og:image:alt" content="${esc(h1)}">`);
      // Size tags described the 1200x630 logo card, not product photos.
      if (/\/assets\/produtos\//.test(img)) h = h.replace(/<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">/, '');
    }
  }
  let tags = '';
  if (!has(h, 'og:site_name')) tags += `<meta property="og:site_name" content="${SITE}">`;
  if (!has(h, 'og:locale')) tags += '<meta property="og:locale" content="pt_BR">';
  if (!has(h, 'twitter:card')) tags += '<meta name="twitter:card" content="summary_large_image">';
  for (const k of ['title', 'description', 'image']) {
    const v = meta(h, 'og:' + k) || (k === 'title' ? strip((h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '') : '');
    if (v && !has(h, 'twitter:' + k)) tags += `<meta name="twitter:${k}" content="${v}">`;
  }
  const alt = meta(h, 'og:image:alt');
  if (alt && !has(h, 'twitter:image:alt')) tags += `<meta name="twitter:image:alt" content="${alt}">`;
  return add(h, tags);
}

// ---------- news content ----------
const NEWS_DIR = 'content/noticias';
const posts = fs.existsSync(NEWS_DIR) ? fs.readdirSync(NEWS_DIR).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join(NEWS_DIR, f), 'utf8'))).filter(p => p.slug && p.date)
  .sort((a, b) => b.date.localeCompare(a.date)) : [];
const modified = p => p.dateModified || p.updated || p.date;

// ---------- all pages ----------
for (const f of walk('dist')) {
  if (!/\.(html|xml|txt|json|webmanifest)$/.test(f)) continue;
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  s = s.replace(OLD, ORIGIN);
  if (f.endsWith('.html')) {
    s = s.replace(/<img([^>]*src="\/assets\/empresa-interior\.avif"[^>]*?)\salt=""/g, '<img$1 alt="Interior da loja Jund-Rol em Jundiaí, com prateleiras de rolamentos e peças"');
    s = s.replace(/<img((?:(?!alt=)[^>])*src="\/assets\/empresa-interior\.avif"(?:(?!alt=)[^>])*)>/g, '<img$1 alt="Interior da loja Jund-Rol em Jundiaí, com prateleiras de rolamentos e peças">');
    // NewsArticle: dateModified + publisher.
    s = s.replace(/<script type="application\/ld\+json">(\{[^<]*"@type":"NewsArticle"[^<]*\})<\/script>/, (m, j) => {
      const d = JSON.parse(j);
      const p = posts.find(x => d.mainEntityOfPage && d.mainEntityOfPage.endsWith('/noticias/' + x.slug + '/'));
      if (!d.dateModified) d.dateModified = p ? modified(p) : d.datePublished;
      if (!d.publisher) d.publisher = { '@type': 'Organization', name: SITE, url: ORIGIN + '/', logo: { '@type': 'ImageObject', url: ORIGIN + '/assets/logo.png' } };
      if (d.author && !d.author.url) d.author.url = ORIGIN + '/empresa/';
      if (!d.inLanguage) d.inLanguage = 'pt-BR';
      return `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`;
    });
    if (/"@type":"NewsArticle"/.test(s)) {
      const d = JSON.parse(s.match(/<script type="application\/ld\+json">(\{[^<]*"@type":"NewsArticle"[^<]*\})<\/script>/)[1]);
      let t = '';
      if (!has(s, 'article:published_time')) t += `<meta property="article:published_time" content="${d.datePublished}">`;
      if (!has(s, 'article:modified_time')) t += `<meta property="article:modified_time" content="${d.dateModified}">`;
      s = add(s, t);
    }
    if (/<link rel="canonical"/.test(s) || /<meta property="og:/.test(s)) s = social(s);
  }
  if (s !== before) { fs.writeFileSync(f, s); changed++; }
}

// ---------- /noticias/ listing: share image + pagination ----------
const LIST = 'dist/noticias/index.html';
const extraPages = [];
if (fs.existsSync(LIST)) {
  let h = fs.readFileSync(LIST, 'utf8');
  const first = posts[0];
  const img = first ? `${ORIGIN}/noticias/${first.slug}.webp` : LOGO_OG;
  let t = '';
  if (!has(h, 'og:type')) t += '<meta property="og:type" content="website">';
  if (!has(h, 'og:image')) t += `<meta property="og:image" content="${img}"><meta property="og:image:type" content="${typeOf(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(first ? (first.alt || first.title) : 'Logo da Jund-Rol Rolamentos')}">`;
  h = social(add(h, t));
  const stories = h.match(/<article class="story">[\s\S]*?<\/article>/g) || [];
  if (stories.length > PER_PAGE) {
    const pages = Math.ceil(stories.length / PER_PAGE);
    const url = n => n === 1 ? '/noticias/' : `/noticias/pagina/${n}/`;
    const base = h;
    const start = base.indexOf(stories[0]);
    const end = base.indexOf(stories[stories.length - 1]) + stories[stories.length - 1].length;
    for (let n = 1; n <= pages; n++) {
      const nav = `<nav class="news-pages" aria-label="Páginas de notícias">${n > 1 ? `<a href="${url(n - 1)}" rel="prev">← Mais recentes</a>` : ''}<span>Página ${n} de ${pages}</span>${n < pages ? `<a href="${url(n + 1)}" rel="next">Mais antigas →</a>` : ''}</nav>`;
      let p = base.slice(0, start) + stories.slice((n - 1) * PER_PAGE, n * PER_PAGE).join('') + nav + base.slice(end);
      p = p.replace('</style>', '.news-pages{display:flex;gap:20px;align-items:center;flex-wrap:wrap;margin:40px 0 0}</style>');
      if (n > 1) {
        p = p.replace(/(<link rel="canonical" href=")[^"]*"/, `$1${ORIGIN}${url(n)}"`)
          .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${ORIGIN}${url(n)}"`)
          .replace(/<title>([\s\S]*?)<\/title>/, (m, x) => `<title>${x.replace(/ \| /, ` (página ${n}) | `)}</title>`)
          .replace('<h1>Notícias</h1>', `<h1>Notícias <small>página ${n}</small></h1>`);
        const dir = `dist/noticias/pagina/${n}`;
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(dir + '/index.html', p);
        extraPages.push(url(n));
      } else h = p;
    }
  }
  fs.writeFileSync(LIST, h);
  console.log('SEO noticias', stories.length, 'matérias,', extraPages.length + 1, 'página(s)');
}

// ---------- sitemap: news with lastmod ----------
const SM = 'dist/sitemap.xml';
if (fs.existsSync(SM)) {
  let x = fs.readFileSync(SM, 'utf8');
  x = x.replace(/\s*<url><loc>https:\/\/jundrol\.com\.br\/noticias\/[^<]*<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?<\/url>/g, '');
  const lines = [];
  if (posts.length) {
    lines.push(`  <url><loc>${ORIGIN}/noticias/</loc><lastmod>${posts.map(modified).sort().pop()}</lastmod></url>`);
    for (const u of extraPages) lines.push(`  <url><loc>${ORIGIN}${u}</loc></url>`);
    for (const p of posts) lines.push(`  <url><loc>${ORIGIN}/noticias/${p.slug}/</loc><lastmod>${modified(p)}</lastmod></url>`);
  } else if (fs.existsSync(LIST)) lines.push(`  <url><loc>${ORIGIN}/noticias/</loc></url>`);
  x = x.replace(/\s*<\/urlset>\s*$/, '\n' + lines.join('\n') + '\n</urlset>\n');
  // Every other page gets the build date as lastmod (pages are regenerated on each deploy).
  const today = new Date().toISOString().slice(0, 10);
  x = x.replace(/<url><loc>([^<]*)<\/loc><\/url>/g, `<url><loc>$1</loc><lastmod>${today}</lastmod></url>`);
  fs.writeFileSync(SM, x);
}

// ---------- product lines: titles and descriptions aimed at local searches ----------
// Search Console (dez/2026): "correias jundiai", "rolamentos em jundiai", "retentores jundiai" have impressions but few clicks.
const LINHAS = {
  'rolamentos': ['Rolamentos industriais em Jundiaí: NSK e IKO | Jund-Rol', 'Rolamentos industriais de esferas, rolos, agulhas e alta precisão em Jundiaí. Envie o código ou as medidas e receba preço e prazo pelo WhatsApp.'],
  'rolamentos-automotivos': ['Rolamentos automotivos em Jundiaí | Jund-Rol', 'Rolamentos de roda, câmbio, alternador e ar-condicionado em Jundiaí. Informe o código ou a aplicação e consulte preço e disponibilidade.'],
  'mancais': ['Mancais em Jundiaí: FRM e outras marcas | Jund-Rol', 'Mancais de apoio, flange, tensor, chapa, inox e caixas bipartidas SN/SNL em Jundiaí. Envie o código ou a medida do eixo e consulte preço.'],
  'lubrificantes': ['Graxas e lubrificantes industriais em Jundiaí | Jund-Rol', 'Graxas, óleos, fluidos de corte e lubrificantes grau alimentício Rocol e LPS em Jundiaí, com envio para todo o Brasil. Consulte preço pelo WhatsApp.'],
  'vedacoes': ['Retentores e vedações em Jundiaí | Jund-Rol', 'Retentores, anéis de vedação, gaxetas, raspadores e selos mecânicos em Jundiaí. Envie a medida ou o código e consulte preço pelo WhatsApp.'],
  'correias': ['Correias industriais em Jundiaí: Optibelt | Jund-Rol', 'Correias trapezoidais, sincronizadoras e em poliuretano em Jundiaí, com linha Optibelt. Envie o código ou a medida e consulte preço.'],
  'acoplamentos': ['Acoplamentos em Jundiaí | Jund-Rol', 'Acoplamentos elásticos, de pinos, de grade, de engrenagem e KTR Rotex em Jundiaí. Envie o modelo ou a medida e consulte preço.'],
  'movimentacao-linear': ['Guias lineares, patins e fusos HIWIN em Jundiaí | Jund-Rol', 'Guias lineares, patins, trilhos, fusos de esferas, rolamentos lineares e atuadores HIWIN em Jundiaí. Informe o modelo ou a aplicação e consulte preço.'],
  'esferas-e-roletes': ['Esferas e roletes em Jundiaí | Jund-Rol', 'Esferas de aço cromo, inox, carbono, cerâmica e metal duro, além de roletes cilíndricos, em Jundiaí. Informe diâmetro e material.'],
  'adesivos-e-travas-quimicas': ['Adesivos e travas químicas em Jundiaí | Jund-Rol', 'Travas e fixadores anaeróbicos, vedadores líquidos, silicone e adesivos instantâneos em Jundiaí. Consulte preço pelo WhatsApp.'],
  'buchas': ['Buchas em Jundiaí | Jund-Rol', 'Buchas de fixação e de desmontagem, porcas, arruelas de trava e chaves de gancho em Jundiaí. Envie o código e consulte preço.']
};
// Brand and automation pages (same rule: title <= 60, description <= 155).
const PAGINAS = {
  ...Object.fromEntries(Object.entries(LINHAS).map(([slug, v]) => [`produtos/${slug}`, v])),
  'marcas/rocol': ['Rocol: graxas e lubrificantes industriais em SP | Jund-Rol', 'Onde comprar Rocol: graxas para rolamentos, lubrificantes grau alimentício e óleos industriais. Atendimento em Jundiaí e envio para todo o Brasil.'],
  'marcas/hiwin': ['HIWIN em SP: guias lineares, patins e trilhos | Jund-Rol', 'Onde comprar HIWIN em SP: guias lineares, patins, trilhos, fusos de esferas e robôs. Atendimento em Jundiaí e envio para todo o Brasil.'],
  'marcas/nsk': ['Rolamentos NSK em Jundiaí e região | Jund-Rol', 'Fornecedor de rolamentos NSK em Jundiaí: esferas, contato angular, rolos cilíndricos e cônicos, axiais e precisão. Envie o código e consulte preço.'],
  'marcas/iko': ['Rolamentos de agulhas IKO em Jundiaí | Jund-Rol', 'Rolamentos IKO em Jundiaí: agulhas, rolos cruzados e rolos cilíndricos para roldanas. Envie o código e consulte preço e disponibilidade.'],
  'marcas/frm': ['Mancais FRM em Jundiaí | Jund-Rol', 'Mancais FRM em Jundiaí: de apoio, flange, tensor, chapa e caixas bipartidas. Envie o código ou a medida do eixo e consulte preço.'],
  'marcas/optibelt': ['Correias Optibelt em Jundiaí | Jund-Rol', 'Correias Optibelt em Jundiaí: trapezoidais, sincronizadoras e em poliuretano para transmissão industrial. Envie o código e consulte preço.'],
  'marcas/lps': ['LPS em Jundiaí: fluidos de corte e manutenção | Jund-Rol', 'Produtos LPS em Jundiaí: fluidos de corte e produtos de manutenção para a indústria. Consulte preço e disponibilidade pelo WhatsApp.'],
  'marcas/magnaflux': ['Magnaflux em Jundiaí: ensaios não destrutivos | Jund-Rol', 'Produtos Magnaflux em Jundiaí para ensaios não destrutivos, como líquido penetrante e partículas magnéticas. Consulte preço.'],
  'automacao/guias-lineares-hiwin': ['Guias lineares HIWIN: patins e trilhos sob medida | Jund-Rol', 'Guias lineares HIWIN com patins e trilhos no comprimento da sua aplicação: séries HG, EG, MG, RG, CG, WE e QH. Atendemos SP e enviamos para o Brasil.'],
  'automacao/fusos-de-esferas-hiwin': ['Fusos de esferas HIWIN em SP | Jund-Rol', 'Fusos de esferas HIWIN laminados e retificados para todo o estado de São Paulo, para alta carga e alta velocidade. Consulte preço.'],
  'automacao/robos-industriais-hiwin': ['Robôs industriais HIWIN em SP | Jund-Rol', 'Robôs HIWIN para todo o estado de São Paulo: articulados de 6 eixos, SCARA e delta para montagem, manipulação e paletização.'],
  // Revisão SEO/GEO (dez/2026): prioridades HIWIN, Rocol, NSK, guias, patins e trilhos. null = mantém a descrição atual.
  '': ['Jund-Rol: rolamentos NSK, HIWIN e Rocol em Jundiaí', 'Desde 1988 em Jundiaí: rolamentos NSK, guias lineares HIWIN, graxas Rocol, mancais e correias para a indústria. Envio para todo o Brasil.'],
  'automacao/guias-lineares-hiwin/hg': ['Guia linear HIWIN HG: patins e trilhos | Jund-Rol', null],
  'automacao/guias-lineares-hiwin/eg': ['Guia linear HIWIN EG: patins e trilhos | Jund-Rol', null],
  'automacao/guias-lineares-hiwin/mg': ['Guia miniatura HIWIN MGN e MGW: patins e trilhos | Jund-Rol', null],
  'automacao/guias-lineares-hiwin/rg': ['Guia de rolos HIWIN RG: patins e trilhos | Jund-Rol', null],
  'automacao/guias-lineares-hiwin/cg': ['Guia linear HIWIN CG: patins e trilhos | Jund-Rol', null],
  'automacao/guias-lineares-hiwin/we': ['Guia linear HIWIN WE: patins e trilho largo | Jund-Rol', null],
  'marcas': ['Marcas: NSK, HIWIN, Rocol, IKO, FRM e Optibelt | Jund-Rol', null],
  'produtos': ['Produtos: rolamentos, mancais, correias e mais | Jund-Rol', null],
  'empresa': ['Sobre a Jund-Rol: rolamentos em Jundiaí desde 1988', null],
  'contato': ['Contato Jund-Rol: WhatsApp, telefones e endereço', null],
  'conteudo/quantidade-certa-de-graxa': ['Graxa em rolamento: como acertar a quantidade | Jund-Rol', null],
  'conteudo/guia-linear-perdendo-precisao': ['Guia linear perdendo precisão: 4 causas comuns | Jund-Rol', null],
  'conteudo/identificar-rolamento-sem-codigo': ['Como identificar rolamento sem código | Jund-Rol', null]
};
for (const [slug, [title, desc]] of Object.entries(PAGINAS)) {
  if (title.length > 60 || (desc && desc.length > 155)) throw new Error('SEO: título/descrição longos em ' + slug + ` (${title.length}/${desc && desc.length})`);
  const f = slug ? `dist/${slug}/index.html` : 'dist/index.html';
  if (!fs.existsSync(f)) continue;
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*"/g, `$1${esc(title)}"`)
    .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*"/g, (m, a) => desc ? `${a}${esc(desc)}"` : m);
  fs.writeFileSync(f, h);
}

// ---------- checks ----------
const left = walk('dist').filter(f => /\.(html|xml|txt)$/.test(f) && /jundrol-rolamentos\.vercel\.app/.test(fs.readFileSync(f, 'utf8')));
if (left.length) throw new Error('SEO: old host still in ' + left.slice(0, 5).join(', '));
const home = fs.readFileSync('dist/index.html', 'utf8');
if (!home.includes(`<link rel="canonical" href="${ORIGIN}/">`)) throw new Error('SEO: home canonical');
console.log('SEO OK', changed, 'arquivos ajustados; sitemap com', posts.length, 'notícias');
