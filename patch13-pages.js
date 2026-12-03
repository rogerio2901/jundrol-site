/* ---------- PDF catalogues: search, viewer and a page per brand ---------- */
const catalogScript = `<script type="module" src="${hashed['catalogos.js']}"></script>\n`;
const brandName = n => (n === 'JUND-ROL' ? 'Jund-Rol' : n === n.toUpperCase() && n.length > 4 ? n[0] + n.slice(1).toLowerCase() : n);
const catInfo = id => catalogMeta.find(m => m.id === id);
const megabytes = bytes => (bytes / 1e6).toFixed(1).replace('.', ',');
const catalogsOf = name => CATALOGS.filter(c => c.brand === name);
const coversOf = name => CATALOGS.flatMap(c => (c.covers || []).filter(r => r.brand === name).map(r => ({ ...r, catalog: c })));
const viewerHref = (id, p = 1) => `/catalogos/ver/?c=${encodeURIComponent(id)}&p=${p}`;
const SEARCH_EXAMPLES = {
  all: ['6205', '6205 ZZ', 'NAS 5010', 'rolamento rígido de esferas'],
  NSK: ['6205', '6305', '6205 ZZ', 'NU 209', 'rolamento rígido de esferas'],
  FRM: ['UCP', 'UCFL'],
  OPTIBELT: ['SPA', 'HTD']
};

function catalogCard(c, { range = null, h = 'h3' } = {}) {
  const m = catInfo(c.id);
  const file = c.file ? `/${c.file}` : `/assets/catalogos/${c.id}.pdf`;
  const facts = [
    c.original,
    range ? `páginas ${range.from} a ${range.to}` : m && `${m.pages} páginas`,
    m && `PDF de ${megabytes(m.bytes)} MB`,
    c.language && `em ${c.language}`
  ].filter(Boolean).join(' · ');
  return `<article class="cat-card">
  <span class="cat-card-icon">${icon('book')}</span>
  <div class="cat-card-body"><${h}>${esc(c.title)}</${h}><p>${esc(facts)}</p></div>
  <div class="cat-card-actions"><a class="btn btn-primary btn-small" href="${viewerHref(c.id, range ? range.from : 1)}">Ver no site</a><a class="btn btn-outline btn-small" href="${file}" download>${icon('download')}Baixar PDF</a></div>
</article>`;
}

const pdfSearch = ({ id, brand = '', sync = true, examples = SEARCH_EXAMPLES.all }) => `<form class="pdf-search" data-pdf-search${brand ? ` data-brand="${esc(brand)}"` : ''}${sync ? '' : ' data-sync-url="false"'} data-status="#${id}-status" data-results="#${id}-results" action="/catalogos/" role="search">
  <label class="sr-only" for="${id}-q">Pesquise por peça, código ou modelo</label>
  <div class="pdf-search-row"><div class="input-icon">${icon('search')}<input id="${id}-q" name="q" type="search" maxlength="80" autocomplete="off" placeholder="Pesquise por peça, código ou modelo"></div><button class="btn btn-primary" type="submit">Pesquisar</button></div>
  ${examples.length ? `<p class="pdf-examples"><span>Exemplos:</span>${examples.map(x => `<button type="button" class="chip" data-example="${esc(x)}">${esc(x)}</button>`).join('')}</p>` : ''}
</form>
<p class="pdf-status" id="${id}-status" role="status" aria-live="polite"></p>
<ol class="pdf-results" id="${id}-results"></ol>`;

{
  const groups = [...new Set(CATALOGS.map(c => c.brand))].sort((a, b) => (a === 'JUND-ROL') - (b === 'JUND-ROL'));
  page({
    url: '/catalogos/', current: '/catalogos/',
    title: 'Catálogos em PDF: pesquise peças, códigos e modelos',
    description: 'Catálogos em PDF organizados por fabricante, com busca no conteúdo e nas tabelas. Encontre o código e veja a página do catálogo no próprio site.',
    ld: [crumbsLd([['Início', '/'], ['Catálogos', '/catalogos/']])],
    preload: catalogScript,
    body: `${breadcrumb([['Início', '/'], ['Catálogos', '/catalogos/']])}
<section class="page-head wrap">
  <h1>Catálogos em PDF</h1>
  <p>Pesquise no conteúdo dos catálogos, inclusive nas tabelas, e veja a página certa no próprio site.</p>
</section>
<section class="wrap pdf-search-box" aria-label="Pesquisar nos catálogos">${pdfSearch({ id: 'busca' })}</section>
<section class="section-tight wrap" aria-labelledby="por-fabricante">
  <h2 id="por-fabricante">Catálogos por fabricante</h2>
  ${groups.map(name => {
    const b = brandBySlug.get(name);
    const link = b ? `<a class="link-arrow" href="/marcas/${b.slug}/">Página do fabricante${icon('arrow')}</a>`
      : name === 'JUND-ROL' ? `<a class="link-arrow" href="/catalogo/">Folhear as páginas ilustradas${icon('arrow')}</a>` : '';
    return `<div class="cat-group">
    <div class="cat-group-head">${b ? `<img src="/assets/${b.image}" alt="" loading="lazy" decoding="async">` : ''}<h3>${esc(brandName(name))}</h3>${link}</div>
    ${catalogsOf(name).map(c => catalogCard(c, { h: 'h4' })).join('')}
  </div>`;
  }).join('\n')}
</section>
${finalCta('Não encontrou o código?', 'Envie o código, as medidas ou uma foto da peça. A equipe confere a equivalência entre fabricantes.')}`
  });

  page({
    url: '/catalogos/ver/', current: '/catalogos/',
    title: 'Catálogo em PDF',
    description: 'Veja as páginas do catálogo no site, com zoom e navegação entre páginas.',
    preload: `<meta name="robots" content="noindex">\n${catalogScript}`,
    body: `${breadcrumb([['Início', '/'], ['Catálogos', '/catalogos/'], ['Visualizar', '/catalogos/ver/']])}
<section class="wrap pdf-viewer" data-pdf-viewer>
  <div data-pdf-ui>
    <div class="pdf-head">
      <div><p class="eyebrow" data-pdf-brand></p><h1 data-pdf-title>Catálogo</h1><p class="pdf-sub" data-pdf-sub></p></div>
      <a class="link-arrow" data-pdf-back href="/catalogos/" hidden>Voltar aos resultados${icon('arrow')}</a>
    </div>
    <div class="pdf-toolbar">
      <div class="pdf-pager">
        <button class="btn btn-outline btn-small" type="button" data-pdf-prev aria-label="Página anterior">‹</button>
        <label class="pdf-page-field"><span class="sr-only">Página do PDF</span><input data-pdf-page type="number" min="1" value="1" inputmode="numeric"></label>
        <span class="pdf-of">de <span data-pdf-total>…</span></span>
        <button class="btn btn-outline btn-small" type="button" data-pdf-next aria-label="Próxima página">›</button>
      </div>
      <span class="pdf-printed" data-pdf-printed></span>
      <div class="pdf-zoom"><button class="btn btn-outline btn-small" type="button" data-pdf-zoom-out aria-label="Diminuir zoom">−</button><span class="pdf-zoom-label" data-pdf-zoom-label>100%</span><button class="btn btn-outline btn-small" type="button" data-pdf-zoom-in aria-label="Aumentar zoom">+</button></div>
      <a class="btn btn-ghost btn-small pdf-download" data-pdf-download href="/catalogos/">${icon('download')}Baixar PDF</a>
    </div>
    <p class="pdf-find" data-pdf-find hidden></p>
    <div class="pdf-stage" data-pdf-stage><div class="pdf-canvas-wrap" data-pdf-wrap><canvas></canvas><div class="pdf-marks" data-pdf-marks></div></div><p class="pdf-loading" data-pdf-loading>Carregando a página…</p></div>
    <section class="pdf-search-box" aria-labelledby="neste-titulo"><h2 id="neste-titulo" class="h3">Pesquisar neste catálogo</h2>${pdfSearch({ id: 'neste', sync: false, examples: [] })}</section>
  </div>
  <div class="note-box" data-pdf-error hidden><p>Não foi possível abrir este catálogo. <a href="/catalogos/">Ver todos os catálogos</a>.</p></div>
  <noscript><p class="note-box">O visualizador precisa de JavaScript ativado. <a href="/catalogos/">Voltar aos catálogos</a>.</p></noscript>
</section>`
  });
  sitemap.splice(sitemap.indexOf('/catalogos/ver/'), 1);
}

// One page per brand: what the site knows about it, its lines and families, its catalogues and a search in them.
for (const b of brands) {
  const name = brandName(b.name);
  const cat = catById.get(b.category);
  const own = catalogsOf(b.name);
  const covers = coversOf(b.name);
  const hasCatalogs = own.length + covers.length > 0;
  const prods = products.filter(p => p.brand === b.name);
  const lineIds = [...new Set([b.category, ...prods.map(p => p.category)])].filter(id => catById.has(id));
  const families = [...new Map(prods.filter(p => p.family && p.family !== 'Outras famílias').map(p => [p.family, p.category])).entries()];
  const line = b.line.toLowerCase() === cat.name.toLowerCase() ? '' : `: ${b.line[0].toLowerCase()}${b.line.slice(1)}`;
  const text = BRAND_TEXT[b.name] || `${name} faz parte do fornecimento da Jund-Rol na linha de ${cat.name.toLowerCase()}${line}.`;
  const brandQuery = `?marca=${encodeURIComponent(b.name)}`;
  page({
    url: `/marcas/${b.slug}/`, current: '/marcas/',
    title: `${name}: produtos e catálogos`,
    description: `${text} Veja as linhas e famílias${hasCatalogs ? ', os catálogos em PDF e pesquise peças e códigos' : ''} da ${name} na Jund-Rol.`.slice(0, 300),
    ld: [crumbsLd([['Início', '/'], ['Marcas', '/marcas/'], [name, `/marcas/${b.slug}/`]])],
    preload: hasCatalogs ? catalogScript : '',
    body: `${breadcrumb([['Início', '/'], ['Marcas', '/marcas/'], [name, `/marcas/${b.slug}/`]])}
<section class="wrap brand-hero">
  <div class="brand-hero-logo"><img src="/assets/${b.image}" alt="${esc(name)}" decoding="async"></div>
  <div class="brand-hero-text">
    <p class="eyebrow">Fabricante</p>
    <h1>${esc(name)}</h1>
    <p class="lead">${esc(text)}</p>
    ${EXCLUSIVE.has(b.name) ? '<p class="badge">Representação com exclusividade regional, conforme o catálogo Jund-Rol</p>' : ''}
    <div class="button-row"><a class="btn btn-primary" href="/produtos/${b.category}/${brandQuery}">Ver produtos da marca${icon('arrow')}</a>${btnWa(`Olá, equipe Jund-Rol! Gostaria de consultar um item da marca ${name}.`, 'Consultar no WhatsApp')}</div>
  </div>
</section>
<section class="section-tight wrap" aria-labelledby="linhas-marca">
  <h2 id="linhas-marca" class="h3">Linhas e famílias</h2>
  <ul class="chip-row">${lineIds.map(id => `<li><a class="chip-link" href="/produtos/${id}/${brandQuery}">${esc(catById.get(id).name)}</a></li>`).join('')}</ul>
  ${families.length ? `<ul class="family-list">${families.map(([f, cid]) => `<li><a href="/produtos/${cid}/${brandQuery}&amp;familia=${encodeURIComponent(f)}">${esc(f)}</a></li>`).join('')}</ul>` : ''}
</section>
<section class="section-tight wrap" aria-labelledby="catalogos-marca">
  <h2 id="catalogos-marca" class="h3">Catálogos em PDF</h2>
  ${hasCatalogs ? `<div class="cat-list">${own.map(c => catalogCard(c)).join('')}${covers.map(r => catalogCard(r.catalog, { range: r })).join('')}</div>`
    : `<p>Ainda não há catálogos da ${esc(name)} no site. <a href="${waLink(`Olá, equipe Jund-Rol! Gostaria de receber o catálogo da marca ${name}.`)}" target="_blank" rel="noopener" data-track="whatsapp_click">Peça o catálogo pelo WhatsApp</a>.</p>`}
</section>
${hasCatalogs ? `<section class="section-tight wrap pdf-search-box" aria-labelledby="busca-marca-titulo">
  <h2 id="busca-marca-titulo" class="h3">Pesquisar nos catálogos da ${esc(name)}</h2>
  ${pdfSearch({ id: 'busca-marca', brand: b.name, examples: SEARCH_EXAMPLES[b.name] || [] })}
</section>` : ''}
${finalCta()}`
  });
}
