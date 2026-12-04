// news.mjs: builds /noticias/ (listing) and one page per story from content/noticias/*.json.
// Pages reuse the site's own shell (top bar, header, footer, WhatsApp button, icon sprite) taken from dist/404.html,
// so news look like the rest of the site. Runs after build.mjs; news-menu.mjs and seo.mjs run after it.
//
// Story JSON fields:
//   slug, title, seoTitle (<= 60), description (<= 155), date (AAAA-MM-DD), author, category, tags[], image, alt
//   caption?, lead? (subtítulo), intro (1º parágrafo), introMore[]? (parágrafos antes do 1º intertítulo)
//   sections[]: { heading, text? | paragraphs[]?, figure?: { image, alt, caption? } }
//   source? (um link) ou sources[]: { label, url }
//   dateModified? (AAAA-MM-DD)
// In text, *palavra* becomes italic.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ARTICLES } from './src/articles.mjs';

const origin = 'https://jundrol.com.br';
const WA = '5511996041937';
const dir = 'dist/noticias';
fs.mkdirSync(dir, { recursive: true });

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = v => esc(v).replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
const plain = v => String(v).replace(/\*([^*\n]+)\*/g, '$1');
const icon = n => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

// ---------- site shell ----------
const shellFile = fs.existsSync('dist/404.html') ? 'dist/404.html' : 'dist/index.html';
const shell = fs.readFileSync(shellFile, 'utf8');
const headAssets = (shell.match(/<link rel="(?:icon|preload|stylesheet)"[^>]*>|<script type="module"[^>]*><\/script>/g) || []).join('\n');
const bodyOpen = shell.slice(shell.indexOf('<body'), shell.indexOf('<main'));
const bodyClose = shell.slice(shell.indexOf('</main>') + '</main>'.length, shell.lastIndexOf('</html>'))
  .replace(/<\/body>\s*$/, '');
if (!bodyOpen || !bodyClose.includes('<footer')) throw Error('news.mjs: site shell not found in ' + shellFile);

// ---------- stories ----------
const posts = fs.readdirSync('content/noticias').filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join('content/noticias', f), 'utf8')))
  .sort((a, b) => b.date.localeCompare(a.date));
const url = p => '/noticias/' + p.slug + '/';
const photo = p => '/noticias/' + p.slug + '.webp';
const longDate = d => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
const paragraphs = s => s.paragraphs || (s.text ? String(s.text).split(/\n\s*\n/) : []);
const allText = p => [p.lead, p.intro, ...(p.introMore || []), ...p.sections.flatMap(s => [s.heading, ...paragraphs(s)])].filter(Boolean).join(' ');
const minutes = p => Math.max(1, Math.round(allText(p).split(/\s+/).length / 200));
const sources = p => p.sources || (p.source ? [{ label: 'Fonte original', url: p.source }] : []);

const CSS = `<style>
.news-head{padding-block:28px 8px}
.news-head h1{font-size:clamp(2.2rem,1.6rem + 2.4vw,3.4rem);margin:0 0 10px}
.news-head .article-lead{max-width:62ch}
.news-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;padding-block:24px 56px}
.news-list .story{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:var(--radius-lg);overflow:hidden;background:#fff;transition:border-color .18s,box-shadow .18s,transform .18s;position:relative}
.news-list .story:hover{border-color:var(--brand-line);box-shadow:var(--shadow);transform:translateY(-2px)}
.news-list .story img{display:block;width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;background:var(--surface-2)}
.story-body{display:flex;flex-direction:column;gap:8px;padding:18px 20px 22px;flex:1}
.story-body h2{font-size:1.25rem;line-height:1.25;margin:0}
.story-body h2 a{color:var(--ink);text-decoration:none}
.story-body h2 a::after{content:"";position:absolute;inset:0}
.story-body p{margin:0;color:var(--ink-2)}
.story-body .lcard-more{margin-top:auto}
.news-list .story:first-child{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}
.news-list .story:first-child{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}.news-list .story:first-child img{height:100%;object-position:left center}
.news-list .story:first-child .story-body{justify-content:center;padding:clamp(20px,3vw,40px)}
.news-list .story:first-child h2{font-size:clamp(1.5rem,1.1rem + 1.2vw,2.1rem)}
.news-list .story:first-child p{font-size:1.1rem}
.news-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-bottom:56px;padding:24px 28px;border-radius:var(--radius-lg);background:var(--brand-soft)}
.news-band h2{margin:0 0 4px}.news-band p{margin:0;color:var(--ink-2)}
.news-byline{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:14px 0 0;color:var(--muted);font-size:.95rem}
.news-figure{margin:28px 0}
.news-figure img{display:block;width:100%;height:auto;border-radius:var(--radius-lg)}
.news-figure figcaption{margin-top:8px;font-size:.9rem;color:var(--muted)}
.news-hero{margin:8px 0 28px}
.article-body .news-figure-square img{max-width:560px;margin-inline:auto}
.article-body .news-figure-square figcaption{text-align:center}
.news-sources{margin-top:36px;padding:20px 24px;border:1px solid var(--line);border-radius:var(--radius-lg);font-size:.95rem}
.news-sources h2{font-size:1.1rem;margin:0 0 10px}
.news-sources ol{margin:0;padding-left:1.2em;display:grid;gap:8px}
.news-sources a{word-break:break-word}
.news-foot{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;margin-top:28px}
.news-tags{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.news-share{display:flex;gap:8px;align-items:center;font-size:.95rem;color:var(--muted)}
.news-share a{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid var(--line);border-radius:30px;color:var(--ink);text-decoration:none;font-weight:600}
.news-share a:hover{border-color:var(--brand-line)}
@media(max-width:900px){.news-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.news-list{grid-template-columns:1fr}.news-list .story:first-child{display:flex}}
</style>`;

function page(route, { title, description, crumbs, body, extra = '' }) {
  const crumbLd = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: plain(n), item: origin + u })) };
  const nav = `<nav class="breadcrumb wrap" aria-label="Você está aqui"><ol>${crumbs.map(([n, u], i) => i === crumbs.length - 1 ? `<li><span aria-current="page">${inline(n)}</span></li>` : `<li><a href="${u}">${inline(n)}</a></li>`).join('')}</ol></nav>`;
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${origin}${route}">
<meta name="theme-color" content="#1E04AC">
<meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Jund-Rol Rolamentos">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${route}">${extra}
${headAssets}
<script type="application/ld+json">${JSON.stringify(crumbLd).replace(/</g, '\\u003c')}</script>
${CSS}
</head>
${bodyOpen}<main id="conteudo" tabindex="-1">
${nav}
${body}
</main>${bodyClose}</body>
</html>
`;
  const folder = path.join('dist', route);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'index.html'), html);
}

const meta = p => `<span class="acard-tag">${esc(p.category)}</span><time datetime="${esc(p.date)}">${longDate(p.date)}</time><span>Leitura de ${minutes(p)} min</span>`;
const figure = (f, src, cls = '') => `<figure class="news-figure ${cls}"><img src="${src}" alt="${esc(f.alt)}" width="${f.w}" height="${f.h}" loading="lazy" decoding="async">${f.caption ? `<figcaption>${inline(f.caption)}</figcaption>` : ''}</figure>`;

// ---------- story pages ----------
const seen = new Set();
for (const p of posts) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || seen.has(p.slug) || !p.alt || !p.author || !p.seoTitle || p.seoTitle.length > 60 || p.description.length > 155) throw Error('Revise os campos de ' + p.slug);
  seen.add(p.slug);
  await sharp(p.image).rotate().resize(1200, 630, { fit: 'cover' }).webp({ quality: 82 }).toFile('dist' + photo(p));

  let n = 0;
  const sectionsHtml = [];
  for (const s of p.sections) {
    let h = (s.heading ? `<h2>${inline(s.heading)}</h2>` : '') + paragraphs(s).map(t => `<p>${inline(t)}</p>`).join('\n');
    if (s.figure) {
      n++;
      const src = `/noticias/${p.slug}-${n}.webp`;
      const info = await sharp(s.figure.image).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 84 }).toFile('dist' + src);
      h += figure({ ...s.figure, w: info.width, h: info.height }, src, info.width === info.height ? 'news-figure-square' : '');
    }
    sectionsHtml.push(h);
  }
  const src = sources(p);
  const shareUrl = origin + url(p);
  const related = [
    ...posts.filter(q => q !== p).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).map(q => ({ href: url(q), title: q.title, tag: q.category, more: 'Ler notícia' })),
    ...ARTICLES.map(a => ({ href: `/conteudo/${a.slug}/`, title: a.title, tag: a.tag, more: 'Ler guia' }))
  ].slice(0, 3);
  const schema = {
    '@context': 'https://schema.org', '@type': 'NewsArticle', headline: plain(p.title), description: p.description,
    datePublished: p.date, ...(p.dateModified ? { dateModified: p.dateModified } : {}),
    author: { '@type': 'Organization', name: p.author }, image: [origin + photo(p)], articleSection: p.category,
    keywords: p.tags, mainEntityOfPage: origin + url(p), ...(src.length ? { citation: src.map(s => s.url) } : {})
  };
  const body = `<article class="wrap article">
  <header class="article-head">
    <p class="acard-meta">${meta(p)}</p>
    <h1>${inline(p.title)}</h1>
    ${p.lead ? `<p class="article-lead">${inline(p.lead)}</p>` : ''}
    <p class="news-byline"><span>Por <strong>${esc(p.author)}</strong></span>${p.dateModified && p.dateModified !== p.date ? `<span>Atualizado em <time datetime="${esc(p.dateModified)}">${longDate(p.dateModified)}</time></span>` : ''}</p>
  </header>
  <figure class="news-figure news-hero"><img src="${photo(p)}" alt="${esc(p.alt)}" width="1200" height="630" fetchpriority="high">${p.caption ? `<figcaption>${inline(p.caption)}</figcaption>` : ''}</figure>
  <div class="article-body">
<p>${inline(p.intro)}</p>
${(p.introMore || []).map(t => `<p>${inline(t)}</p>`).join('\n')}
${sectionsHtml.join('\n')}
  </div>
  ${src.length ? `<section class="news-sources" aria-labelledby="fontes"><h2 id="fontes">Fontes</h2><ol>${src.map(s => `<li>${inline(s.label)}: <a href="${esc(new URL(s.url).href)}" target="_blank" rel="noopener">${esc(new URL(s.url).hostname.replace(/^www\./, ''))}</a></li>`).join('')}</ol></section>` : ''}
  <div class="news-foot">
    <ul class="news-tags">${p.tags.map(t => `<li class="acard-tag">${esc(t)}</li>`).join('')}</ul>
    <p class="news-share">Compartilhar:
      <a href="https://wa.me/?text=${encodeURIComponent(plain(p.title) + ' ' + shareUrl)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
      <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener">LinkedIn</a></p>
  </div>
  <aside class="article-cta">
    <h2 class="h4">Precisa de rolamento com procedência?</h2>
    <p>A Jund-Rol fornece rolamentos e componentes de marcas reconhecidas desde 1988. Mande o código, as medidas ou uma foto da peça.</p>
    <div class="button-row"><a class="btn btn-wa" href="${waLink(`Olá, equipe Jund-Rol! Li a notícia "${plain(p.title)}" e gostaria de consultar uma peça.`)}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}<span>Falar no WhatsApp</span></a><a class="btn btn-outline" href="/orcamento/">Solicitar orçamento${icon('arrow')}</a></div>
  </aside>
</article>
${related.length ? `<section class="wrap section-tight">
  <h2 class="h3">Leia também</h2>
  <ul class="acard-grid">${related.map(r => `<li><a class="acard" href="${r.href}">
  <span class="acard-meta"><span class="acard-tag">${esc(r.tag)}</span></span>
  <span class="acard-title">${inline(r.title)}</span>
  <span class="lcard-more">${r.more}${icon('arrow')}</span>
</a></li>`).join('')}</ul>
</section>` : ''}`;
  page(url(p), {
    title: p.seoTitle, description: p.description, crumbs: [['Início', '/'], ['Notícias', '/noticias/'], [p.title, url(p)]], body,
    extra: `<meta property="og:type" content="article"><meta property="og:image" content="${origin}${photo(p)}"><meta property="og:image:type" content="image/webp"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.alt)}"><meta property="article:section" content="${esc(p.category)}">${p.tags.map(t => `<meta property="article:tag" content="${esc(t)}">`).join('')}<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
  });
}

// ---------- listing ----------
// seo.mjs paginates on the literal <article class="story"> and <h1>Notícias</h1>; keep both.
page('/noticias/', {
  title: 'Notícias sobre rolamentos e o setor industrial | Jund-Rol',
  description: 'Notícias sobre rolamentos, qualidade, falsificação e mercado industrial, com análise da Jund-Rol, distribuidora em Jundiaí desde 1988.',
  crumbs: [['Início', '/'], ['Notícias', '/noticias/']],
  body: `<header class="wrap news-head">
  <p class="eyebrow">Mercado e manutenção</p>
  <h1>Notícias</h1>
  <p class="article-lead">O que acontece no mercado de rolamentos e componentes industriais, explicado para quem compra, especifica e faz a manutenção.</p>
</header>
<div class="wrap news-list">${posts.map(p => `<article class="story"><img src="${photo(p)}" alt="${esc(p.alt)}" width="1200" height="630" loading="lazy" decoding="async"><div class="story-body"><p class="acard-meta">${meta(p)}</p><h2><a href="${url(p)}">${inline(p.title)}</a></h2><p>${esc(p.description)}</p><span class="lcard-more">Ler notícia${icon('arrow')}</span></div></article>`).join('')}</div>
<section class="wrap"><div class="news-band"><div><h2 class="h4">Guias técnicos para a manutenção</h2><p>Identificação de rolamentos, lubrificação e movimentação linear, passo a passo.</p></div><a class="btn btn-outline" href="/conteudo/">Ver os guias${icon('arrow')}</a></div></section>`
});

// ---------- sitemap, robots, home link ----------
const map = 'dist/sitemap.xml';
fs.writeFileSync(map, fs.readFileSync(map, 'utf8').replaceAll('https://jundrol-rolamentos.vercel.app', origin).replace('</urlset>', ['/noticias/', ...posts.map(url)].map(r => '<url><loc>' + origin + r + '</loc></url>').join('\n') + '</urlset>'));
fs.writeFileSync('dist/robots.txt', fs.readFileSync('dist/robots.txt', 'utf8').replaceAll('https://jundrol-rolamentos.vercel.app', origin));
const home = fs.readFileSync('dist/index.html', 'utf8');
fs.writeFileSync('dist/index.html', home.replace(/(<a\b[^>]*href="\/conteudo\/"[^>]*>)/, '<a href="/noticias/">Notícias</a>$1'));
console.log('Notícias:', posts.length);
