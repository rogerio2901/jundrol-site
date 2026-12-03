// Automation, as on the reference site: home carousel "Movimentação linear e automação robotizada" (white cards,
// product photo, title); each card opens the category page with its product list; each product has its own page.
// The 5 cards of the "Automação industrial" section open the related category page instead of WhatsApp.
// Data: src/automacao.mjs (categories), src/automacao-produtos.mjs (products), src/automacao-art.mjs (fallback drawings).
// Photos: assets/automacao/fotos/<key>.* downloaded by automacao-fotos.mjs.
import fs from "node:fs";
import crypto from "node:crypto";

const DEFS = `
/* ---------- Movimentação linear e automação robotizada ---------- */
const AUTO_COVER = { 'robos-articulados': 'ra605', 'robo-scara': 'scara', 'servomotores': 'servomotor', 'fusos-maquinas-operatrizes': 'fuso', 'fusos-de-esferas-hiwin': 'fuso-laminado', 'guias-lineares-hiwin': 'guia-hg', 'robo-scara-serie-lu': 'rs410', 'robos-industriais-hiwin': 'ra610', 'robos-cartesianos': 'kk' };
const autoFoto = key => key && ['png', 'jpg', 'webp'].map(x => \`automacao/fotos/\${key}.\${x}\`).find(f => fs.existsSync(path.join('assets', f)));
const autoImg = (key, cat, alt, eager = false) => {
  const f = autoFoto(key);
  return f
    ? \`<img src="/assets/\${f}" alt="\${esc(alt)}" width="800" height="800" loading="\${eager ? 'eager' : 'lazy'}" decoding="async">\`
    : \`<svg class="ma-svg" viewBox="0 0 240 240" role="img" aria-label="\${esc(alt)}">\${AUTO_ART[cat]}</svg>\`;
};
const AUTO_BY_SLUG = new Map(AUTO_PAGES.map(it => [it.slug, it]));
// Products of a category, with "ref" entries resolved to the product in its own category.
const autoProd = (cat, slug) => ({ ...AUTO_PRODUCTS[cat].find(p => p.slug === slug), cat });
const autoItems = cat => (AUTO_PRODUCTS[cat] || []).map(p => p.ref ? autoProd(...p.ref.split('/')) : { ...p, cat });
const AUTO_CARD_PAGE = { 'guias-lineares': 'guias-lineares-hiwin', 'fusos-de-esferas': 'fusos-de-esferas-hiwin', 'patins-e-trilhos': 'guias-lineares-hiwin', 'servomotores': 'servomotores', 'robos-industriais': 'robos-industriais-hiwin' };
const maCard = (href, img, name, more = '') => \`<li class="ma-item"><a class="ma-card" href="\${href}"><span class="ma-art">\${img}</span><span class="ma-name">\${esc(name)}</span>\${more}</a></li>\`;
const catCard = it => maCard(\`/automacao/\${it.slug}/\`, autoImg(AUTO_COVER[it.slug], it.slug, it.name), it.name);
const prodCard = p => maCard(\`/automacao/\${p.cat}/\${p.slug}/\`, autoImg(p.img, p.cat, p.name), p.name, \`<span class="ma-more">Ver detalhes\${icon('arrow')}</span>\`);
const maCarousel = (items, id) => \`<div class="ma-carousel" data-ma>
    <button class="ma-nav ma-prev" type="button" data-ma-prev aria-controls="\${id}" aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button>
    <ul class="ma-track" id="\${id}">\${items.map(catCard).join('')}</ul>
    <button class="ma-nav ma-next" type="button" data-ma-next aria-controls="\${id}" aria-label="Próximo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button>
  </div>\`;
const MA_SCRIPT = \`<script>document.querySelectorAll('[data-ma]').forEach(function(c){var t=c.querySelector('.ma-track');function go(d){var w=t.querySelector('.ma-item');t.scrollBy({left:d*(w?w.getBoundingClientRect().width+20:300),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}c.querySelector('[data-ma-prev]').addEventListener('click',function(){go(-1)});c.querySelector('[data-ma-next]').addEventListener('click',function(){go(1)})});</script>\`;
const maSection = () => \`<section class="section ma" aria-labelledby="ma-titulo">
  <div class="wrap">
    <h2 id="ma-titulo" class="ma-title">\${AUTO_SECTION_TITLE}</h2>
    \${maCarousel(AUTO_PAGES, 'ma-home')}
  </div>
</section>
\${MA_SCRIPT}\`;
const maSpecs = facts => \`<dl class="spec-list">\${facts.map(([k, v]) => \`<div><dt>\${esc(k)}</dt><dd>\${esc(v)}</dd></div>\`).join('')}</dl>\`;
`;

const PAGES = `
/* ---------- Automação: index, category pages (product list) and product pages ---------- */
page({
  url: '/automacao/', current: '/produtos/',
  title: AUTO_SECTION_TITLE,
  description: 'Robôs articulados, SCARA e cartesianos, servomotores, fusos de esferas, guias lineares HIWIN e produtos Boston Gear. Consulte a Jund-Rol.',
  ld: [crumbsLd([['Início', '/'], ['Automação', '/automacao/']])],
  body: \`\${breadcrumb([['Início', '/'], ['Automação', '/automacao/']])}
<section class="wrap ma-page">
  <h1 class="ma-h1">\${AUTO_SECTION_TITLE}</h1>
  <ul class="ma-grid">\${AUTO_PAGES.map(catCard).join('')}</ul>
</section>
\${finalCta()}\`
});
for (const it of AUTO_PAGES) {
  const crumbs = [['Início', '/'], ['Automação', '/automacao/'], [it.name, \`/automacao/\${it.slug}/\`]];
  const items = autoItems(it.slug);
  const others = AUTO_PAGES.filter(o => o.slug !== it.slug);
  page({
    url: \`/automacao/\${it.slug}/\`, current: '/produtos/',
    title: it.name,
    description: it.lead.slice(0, 300),
    ld: [crumbsLd(crumbs)],
    body: \`\${breadcrumb(crumbs)}
<section class="wrap ma-page">
  <h1 class="ma-h1">\${esc(it.name)}</h1>
  <p class="ma-lead">\${esc(it.lead)}</p>
  <ul class="ma-grid">\${items.map(prodCard).join('')}</ul>
</section>
<section class="wrap ma-info" aria-labelledby="ma-info-t">
  <div>
    <h2 id="ma-info-t" class="h3">Informações técnicas</h2>
    \${maSpecs(it.facts)}
  </div>
  <div>
    \${it.table ? \`<div class="ma-table-wrap"><table class="ma-table"><thead><tr>\${it.table.head.map(h => \`<th scope="col">\${esc(h)}</th>\`).join('')}</tr></thead><tbody>\${it.table.rows.map(r => \`<tr>\${r.map((c, i) => i ? \`<td>\${esc(c)}</td>\` : \`<th scope="row">\${esc(c)}</th>\`).join('')}</tr>\`).join('')}</tbody></table></div>\` : ''}
    <div class="help-box"><h2 class="h4">Para cotar, informe</h2><ul class="check-list">\${it.ask.map(q => \`<li>\${icon('check')}\${esc(q)}</li>\`).join('')}</ul>
    \${btnWa(\`Olá, equipe Jund-Rol! Gostaria de um orçamento de \${it.name}.\`, 'Solicitar orçamento pelo WhatsApp')}</div>
  </div>
</section>
<section class="wrap ma-others" aria-labelledby="ma-outros">
  <h2 id="ma-outros" class="ma-title ma-title-sm">Outras soluções</h2>
  \${maCarousel(others, 'ma-outros-lista')}
</section>
\${MA_SCRIPT}
\${finalCta()}\`
  });
  for (const p of (AUTO_PRODUCTS[it.slug] || []).filter(p => !p.ref)) {
    const pc = [...crumbs, [p.name, \`/automacao/\${it.slug}/\${p.slug}/\`]];
    const sib = items.filter(o => !(o.cat === it.slug && o.slug === p.slug)).slice(0, 4);
    const foto = autoFoto(p.img);
    page({
      url: \`/automacao/\${it.slug}/\${p.slug}/\`, current: '/produtos/',
      title: p.name,
      description: \`\${p.text} Consulte preço e disponibilidade com a Jund-Rol.\`.slice(0, 300),
      ld: [crumbsLd(pc)],
      body: \`\${breadcrumb(pc)}
<article class="product-detail wrap ma-detail">
  <div class="detail-media">
    <div class="detail-image ma-art ma-art-lg">\${autoImg(p.img, it.slug, p.name, true)}</div>
    \${foto ? '<p class="small">Imagem do fabricante, ilustrativa. Acabamento e versão variam conforme o modelo.</p>' : ''}
  </div>
  <div class="detail-info">
    <p class="product-meta"><a href="/automacao/\${it.slug}/">\${esc(it.name)}</a></p>
    <h1>\${esc(p.name)}</h1>
    <p class="lead">\${esc(p.text)}</p>
    \${maSpecs(p.facts)}
    <div class="order-box">
      <a class="btn btn-wa btn-lg" href="\${waLink(\`Olá, equipe Jund-Rol! Gostaria de um orçamento de \${p.name}.\`)}" target="_blank" rel="noopener" data-track="whatsapp_click">\${icon('whatsapp')}Solicitar orçamento pelo WhatsApp</a>
      <p class="small">Dados de catálogo do fabricante. Modelo, preço e prazo são confirmados na conversa.</p>
    </div>
  </div>
</article>
\${sib.length ? \`<section class="wrap ma-others" aria-labelledby="ma-rel">
  <h2 id="ma-rel" class="ma-title ma-title-sm">Outros produtos em \${esc(it.name)}</h2>
  <ul class="ma-grid ma-grid-4">\${sib.map(prodCard).join('')}</ul>
</section>\` : ''}
\${finalCta()}\`
    });
  }
}
`;

const CSS = `/* ---------- Movimentação linear e automação robotizada ---------- */
.ma { background: #fff; }
.ma-title { text-align: center; text-transform: uppercase; font-size: clamp(1.35rem, 1rem + 1.4vw, 2rem); letter-spacing: .01em; margin: 0 0 36px; }
.ma-title-sm { font-size: clamp(1.15rem, 1rem + .6vw, 1.45rem); margin-bottom: 24px; }
.ma-carousel { position: relative; padding: 0 52px; }
.ma-track { list-style: none; margin: 0; padding: 4px 2px 14px; display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 4 * 20px) / 5); gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; align-items: stretch; }
.ma-track::-webkit-scrollbar { display: none; }
.ma-item { scroll-snap-align: start; }
.ma-card { height: 100%; display: flex; flex-direction: column; border: 1px solid #dcdcdc; border-radius: 2px; background: #fff; color: var(--ink); text-decoration: none; transition: box-shadow .18s, border-color .18s; }
.ma-card:hover { border-color: #bfc3cc; box-shadow: 0 6px 18px rgba(20, 22, 40, .10); }
.ma-art { display: grid; place-items: center; aspect-ratio: 1 / 1; background: #fff; color: var(--brand); overflow: hidden; }
.ma-art img { width: 100%; height: 100%; object-fit: contain; padding: 8px; }
.ma-svg { width: 74%; height: 74%; }
.ma-svg .fill { fill: var(--brand-soft); }
.ma-svg .acc { stroke: #e0533d; }
.ma-name { padding: 14px 12px 18px; font-size: 1rem; font-weight: 500; line-height: 1.35; text-transform: uppercase; text-align: center; color: #2b2f38; flex: 1; display: grid; place-items: center; }
.ma-more { display: flex; justify-content: center; align-items: center; gap: .35em; padding: 0 12px 16px; margin-top: -8px; color: var(--brand); font-weight: 700; font-size: .92rem; }
.ma-more .icon { width: 16px; height: 16px; }
.ma-nav { position: absolute; top: calc(50% - 40px); width: 44px; height: 64px; border: 0; background: none; color: #b5b8bf; cursor: pointer; display: grid; place-items: center; }
.ma-nav svg { width: 40px; height: 56px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.ma-nav:hover { color: var(--ink-2); }
.ma-prev { left: 0; } .ma-next { right: 0; }
.ma-page { padding-bottom: 40px; }
.ma-h1 { text-transform: uppercase; font-size: clamp(1.6rem, 1.2rem + 1.6vw, 2.4rem); margin: 12px 0 8px; }
.ma-lead { color: var(--ink-2); font-size: 1.08rem; max-width: 46em; margin: 0 0 28px; }
.ma-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 20px; }
.ma-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.ma-info { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; max-width: 900px; padding-bottom: 48px; align-items: start; }
.ma-info > div { min-width: 0; }
.ma-info .spec-list { margin-top: 12px; }
.ma-info .help-box { margin-top: 0; }
.ma-info .ma-table-wrap + .help-box { margin-top: 20px; }
.ma-info .btn-wa { margin-top: 16px; }
.ma-art-lg { aspect-ratio: 1 / 1; background: #fff; }
.ma-art-lg .ma-svg { width: 70%; height: 70%; }
.ma-table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--radius); }
.ma-table { width: 100%; border-collapse: collapse; font-size: .95rem; }
.ma-table th, .ma-table td { padding: 10px 12px; text-align: left; border-top: 1px solid var(--line); white-space: nowrap; }
.ma-table thead th { border-top: 0; background: var(--surface-2); color: var(--ink-2); font-size: .88rem; }
.ma-table tbody th { font-weight: 700; }
.ma-others { padding-bottom: 56px; }
.auto-more-page { color: var(--brand); }
@media (max-width: 1020px) {
  .ma-track { grid-auto-columns: calc((100% - 2 * 20px) / 3); }
  .ma-grid, .ma-grid-4 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ma-info { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .ma-carousel { padding: 0; }
  .ma-track { grid-auto-columns: 64%; gap: 12px; }
  .ma-grid, .ma-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .ma-nav { display: none; }
  .ma-name { font-size: .86rem; padding: 10px 8px 14px; }
  .ma-title { margin-bottom: 24px; }
}

`;

const EDITS = [
  ["build.mjs", "import { ARTICLES } from './src/articles.mjs';", "import { ARTICLES } from './src/articles.mjs';\nimport { AUTO_PAGES, AUTO_SECTION_TITLE } from './src/automacao.mjs';\nimport { AUTO_PRODUCTS } from './src/automacao-produtos.mjs';\nimport { ART as AUTO_ART } from './src/automacao-art.mjs';"],
  ["build.mjs", "const HOURS = [", DEFS + "const HOURS = ["],
  // Existing home cards: open the category page (same look, "Ver detalhes" instead of "Consultar").
  ["build.mjs", "<a class=\"auto-card\" href=\"${waLink(`Olá, equipe Jund-Rol! Gostaria de informações e orçamento de ${name.toLowerCase()} HIWIN.`)}\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_click\">",
    "<a class=\"auto-card\" href=\"/automacao/${AUTO_CARD_PAGE[id]}/\">"],
  ["build.mjs", "<span class=\"auto-more\">${icon('whatsapp')}Consultar</span>", "<span class=\"auto-more auto-more-page\">Ver detalhes${icon('arrow')}</span>"],
  // New carousel right after the automation section.
  ["build.mjs", "${autoSection()}\n", "${autoSection()}\n\n${maSection()}\n"],
  ["build.mjs", "fs.writeFileSync(path.join(OUT, 'sitemap.xml')", PAGES + "fs.writeFileSync(path.join(OUT, 'sitemap.xml')"],
  ["src/styles.css", "@media print {", CSS + "@media print {"]
];
const out = {};
for (const [file, from, to] of EDITS) {
  const s = out[file] ?? fs.readFileSync(file, "utf8");
  if (s.split(from).length !== 2) throw new Error("anchor not unique in " + file + ": " + from.slice(0, 60));
  out[file] = s.replace(from, () => to);
}
for (const [file, s] of Object.entries(out)) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
