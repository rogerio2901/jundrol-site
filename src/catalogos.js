// PDF catalogues: content search (/catalogos/, brand pages, viewer) and the page viewer (/catalogos/ver/).
// The index is prepared at build time (catalog-index.mjs); a search only loads the small index files it needs.
import { fold, queryTerms, shardKey, foldWithMap, codeKey, translateQuery, typePt, SUFFIX_INFO } from './search-core.js';

const $ = (s, el = document) => el.querySelector(s);
const MAX_CODES = 12;
const MAX_PAGES = 20;
const cache = new Map();
const getJson = url => {
  if (!cache.has(url)) cache.set(url, fetch(url + (url.includes('?') ? '&' : '?') + 'v=20261118-21-catalogos', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null));
  return cache.get(url);
};
const meta = () => getJson('/assets/busca/meta.json');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brandLabel = b => (b === 'JUND-ROL' ? 'Jund-Rol' : b.length > 4 && b === b.toUpperCase() ? b[0] + b.slice(1).toLowerCase() : b);
const titleCase = h => h.toLowerCase().replace(/(^|[\s(-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const pageRef = (cat, page) => {
  const printed = cat.labels?.[page - 1];
  return printed ? `página ${printed} (página ${page} do PDF)` : `página ${page}`;
};
const viewerUrl = (cat, page, q, row) =>
  `/catalogos/ver/?c=${encodeURIComponent(cat.id)}&p=${page}${q ? `&q=${encodeURIComponent(q)}` : ''}${row ? `&r=${row.y}&x=${row.x}` : ''}`;

// A page belongs to a brand when the catalogue is the brand's own, or when it is inside a range the catalogue lists for it.
function inScope(cat, page, scope) {
  if (scope.catalog && cat.id !== scope.catalog) return false;
  if (!scope.brand || cat.brand === scope.brand) return true;
  return cat.covers.some(r => r.brand === scope.brand && page >= r.from && page <= r.to);
}

// Bearing numbers read from the catalogue tables: exact number first, then numbers that start with the query.
async function searchCodes(q, m, scope) {
  const key = codeKey(q);
  if (key.length < 3 || !/\d/.test(key)) return [];
  const shard = (await getJson(`/assets/busca/cod/${shardKey(key)}.json`)) || {};
  const keys = Object.keys(shard).filter(k => k.startsWith(key))
    .sort((a, b) => (a === key ? -1 : b === key ? 1 : a.length - b.length || a.localeCompare(b)));
  const out = [];
  for (const k of keys) {
    for (const e of shard[k]) {
      const cat = m.catalogs[e[0]];
      if (!cat || !inScope(cat, e[1], scope)) continue;
      out.push({ exact: k === key, cat, page: e[1], code: e[2], variant: e[3], d: e[4], D: e[5], B: e[6], y: e[7], x: e[8], legend: e[9] });
    }
    if (out.length >= MAX_CODES) break;
  }
  return out.slice(0, MAX_CODES);
}

// Pages whose text holds every term (prefix match), ranked by exact words and by the section title.
async function searchPages(terms, m, scope) {
  if (!terms.length) return [];
  const keys = [...new Set(terms.map(shardKey))];
  const [shards, head] = await Promise.all([
    Promise.all(keys.map(k => getJson(`/assets/busca/idx/${k}.json`))),
    getJson('/assets/busca/head.json')
  ]);
  const byKey = new Map(keys.map((k, i) => [k, shards[i] || {}]));
  let pages = null;
  const score = new Map();
  for (const t of terms) {
    const found = new Set();
    for (const [term, list] of Object.entries(byKey.get(shardKey(t)))) {
      if (!term.startsWith(t)) continue;
      for (const code of list) {
        found.add(code);
        score.set(code, (score.get(code) || 0) + (term === t ? 3 : 1));
      }
    }
    for (const [term, list] of Object.entries(head || {})) {
      if (term.startsWith(t)) for (const code of list) score.set(code, (score.get(code) || 0) + 4);
    }
    pages = pages ? new Set([...pages].filter(c => found.has(c))) : found;
    if (!pages.size) return [];
  }
  return [...pages]
    .map(code => ({ cat: m.catalogs[Math.floor(code / 10000)], page: code % 10000, score: score.get(code) }))
    .filter(h => h.cat && inScope(h.cat, h.page, scope))
    .sort((a, b) => b.score - a.score || m.catalogs.indexOf(a.cat) - m.catalogs.indexOf(b.cat) || a.page - b.page);
}

async function pageText(m, cat, page) {
  const chunk = await getJson(`/assets/busca/txt/${cat.id}-${Math.floor((page - 1) / m.chunk)}.json`);
  return chunk?.[(page - 1) % m.chunk] || '';
}

function excerpt(text, terms) {
  // The line that holds the most query words (a phrase such as "deep groove ball bearings" beats a lone "bearings").
  const lines = text.split('\n');
  const res = terms.map(t => new RegExp(`(^|[^a-z0-9])(${t})`, 'g'));
  let best = null;
  for (const [i, line] of lines.entries()) {
    const { folded } = foldWithMap(line);
    const found = [];
    res.forEach((re, k) => { re.lastIndex = 0; const m = re.exec(folded); if (m) found.push({ k, s: m.index + m[1].length, e: m.index + m[1].length + m[2].length }); });
    if (!found.length) continue;
    const score = found.length * 10 - (Math.max(...found.map(f => f.e)) - Math.min(...found.map(f => f.s))) / 40;
    if (!best || score > best.score) best = { score, i, found };
  }
  if (!best) {
    // Joined codes ("nas5010") match words separated by a space or dash in the text.
    const re = new RegExp(terms.map(t => t.split('').join('[^a-z0-9]?')).join('|'));
    for (const [i, line] of lines.entries()) {
      const m = re.exec(foldWithMap(line).folded);
      if (m) { best = { i, found: [{ s: m.index, e: m.index + m[0].length }] }; break; }
    }
  }
  if (!best) return { term: '', html: esc(text.slice(0, 200)) };
  const line = lines[best.i];
  const { map } = foldWithMap(line);
  // Mark the matched words; when they sit close together, mark the whole phrase between them.
  const f = best.found.sort((a, b) => a.s - b.s);
  const span = f[f.length - 1].e - f[0].s <= 60 ? [{ s: f[0].s, e: f[f.length - 1].e }] : [f[0]];
  const grow = (a, b) => {
    let w1 = map[a], w2 = map[b - 1] + 1;
    while (w2 < line.length && /[\p{L}\p{N}\-./]/u.test(line[w2])) w2++;
    while (w1 > 0 && /[\p{L}\p{N}\-./]/u.test(line[w1 - 1])) w1--;
    return [w1, w2];
  };
  const [w1, w2] = grow(span[0].s, span[0].e);
  const s = Math.max(0, w1 - 90), e = Math.min(line.length, w2 + 140);
  const html = `${s > 0 ? '…' : ''}${esc(line.slice(s, w1))}<mark>${esc(line.slice(w1, w2))}</mark>${esc(line.slice(w2, e))}${e < line.length ? '…' : ''}`;
  return { term: line.slice(w1, w2).replace(/[.\-/]+$/, ''), html };
}

function sectionLine(cat, page) {
  const h = cat.headings?.[page - 1] || '';
  if (!h) return '';
  const pt = typePt(h);
  return pt ? `${pt} <span class="pdf-hit-orig">(${esc(titleCase(h))})</span>` : esc(titleCase(h));
}

function codeHit(h, q) {
  const li = document.createElement('li');
  const name = h.variant ? `${h.code} ${h.variant}` : h.code;
  const info = h.variant && h.legend && SUFFIX_INFO[h.variant];
  const dims = [h.d && `d ${h.d}`, h.D && `D ${h.D}`, h.B && `B ${h.B}`].filter(Boolean).join(' · ');
  li.className = 'pdf-hit';
  li.innerHTML = `<p class="pdf-hit-kind">${sectionLine(h.cat, h.page) || 'Tabela do catálogo'}</p>
<p class="pdf-hit-term">${esc(name)}${info ? ` <span class="pdf-hit-variant">${esc(info[1])} · ${esc(info[0])}</span>` : ''}</p>
${dims ? `<p class="pdf-hit-dims">Dimensões na tabela: ${esc(dims)} mm</p>` : ''}
<p class="pdf-hit-meta"><strong>${esc(brandLabel(h.cat.brand))}</strong> · ${esc(h.cat.title)} · ${esc(pageRef(h.cat, h.page))}</p>
<a class="btn btn-primary btn-small" href="${viewerUrl(h.cat, h.page, name, h)}">Ver no catálogo</a>`;
  return li;
}

function pageHit(h, text, terms, q) {
  const li = document.createElement('li');
  const ex = excerpt(text, terms);
  li.className = 'pdf-hit';
  li.innerHTML = `<p class="pdf-hit-kind">${sectionLine(h.cat, h.page) || esc(h.cat.title)}</p>
${ex.term ? `<p class="pdf-hit-term">${esc(ex.term)}</p>` : ''}
<p class="pdf-hit-snippet">${ex.html}</p>
<p class="pdf-hit-meta"><strong>${esc(brandLabel(h.cat.brand))}</strong> · ${esc(h.cat.title)} · ${esc(pageRef(h.cat, h.page))}</p>
<a class="btn btn-primary btn-small" href="${viewerUrl(h.cat, h.page, q)}">Ver no catálogo</a>`;
  return li;
}

function initSearch(form) {
  const input = form.elements.q;
  const scope = { brand: form.dataset.brand || '', catalog: form.dataset.catalog || '' };
  const status = $(form.dataset.status);
  const list = $(form.dataset.results);
  const syncUrl = form.dataset.syncUrl !== 'false';
  let seq = 0;
  async function run(raw, { push = true } = {}) {
    const my = ++seq;
    const q = raw.trim().slice(0, 80);
    list.replaceChildren();
    if (queryTerms(q).length === 0 && codeKey(q).length < 2) {
      status.textContent = q ? 'Digite pelo menos dois caracteres da peça, código ou modelo.' : '';
      return;
    }
    status.textContent = 'Pesquisando nos catálogos…';
    if (push && syncUrl) {
      const u = new URL(location.href);
      u.searchParams.set('q', q);
      history.replaceState(null, '', u);
    }
    const m = await meta();
    if (!m) { status.textContent = 'A busca não está disponível agora. Tente novamente em instantes.'; return; }
    const en = translateQuery(q);
    const [codes, own, translated] = await Promise.all([
      searchCodes(q, m, scope),
      searchPages(queryTerms(q), m, scope),
      en ? searchPages(queryTerms(en), m, scope) : []
    ]);
    if (my !== seq) return;
    // Pages already shown as a table row are not repeated; translated matches follow the literal ones.
    const seen = new Set(codes.map(c => `${c.cat.id}:${c.page}`));
    const pages = [];
    for (const [h, terms] of [...own.map(h => [h, queryTerms(q)]), ...translated.map(h => [h, queryTerms(en)])]) {
      const k = `${h.cat.id}:${h.page}`;
      if (seen.has(k)) continue;
      seen.add(k);
      pages.push([h, terms]);
    }
    const shownPages = pages.slice(0, MAX_PAGES);
    const texts = await Promise.all(shownPages.map(([h]) => pageText(m, h.cat, h.page)));
    if (my !== seq) return;
    if (!codes.length && !shownPages.length) {
      status.innerHTML = `Nenhum resultado para “${esc(q)}” nos catálogos${scope.catalog ? ' deste arquivo' : scope.brand ? ' desta marca' : ''}. Confira o código ou tente só a parte principal (ex.: 6205 em vez de 6205-2RS). Se preferir, <a href="/orcamento/?codigo=${encodeURIComponent(q)}">envie o código para a equipe</a>.`;
      return;
    }
    const exact = codes.filter(c => c.exact);
    let msg = `Resultados para “${q}”`;
    if (en) msg += `. Também pesquisamos “${en}”, porque o catálogo está em inglês`;
    if (codes.length && !exact.length) msg += `. Não há o código exato; abaixo, códigos que começam com “${q}”`;
    if (pages.length > MAX_PAGES) msg += '. Mostrando as páginas mais relevantes; refine a busca para ver outras';
    status.textContent = `${msg}.`;
    const frag = document.createDocumentFragment();
    for (const c of codes) frag.append(codeHit(c, q));
    shownPages.forEach(([h, terms], i) => frag.append(pageHit(h, texts[i], terms, q)));
    list.append(frag);
  }
  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); });
  form.querySelectorAll('[data-example]').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.example; run(input.value); }));
  const initial = syncUrl && new URLSearchParams(location.search).get('q');
  if (initial) { input.value = initial.slice(0, 80); run(input.value, { push: false }); }
}

async function initViewer(root) {
  const params = new URLSearchParams(location.search);
  const m = await meta();
  const cat = m?.catalogs.find(c => c.id === params.get('c'));
  const ui = $('[data-pdf-ui]', root);
  const fail = () => { $('[data-pdf-error]', root).hidden = false; ui.hidden = true; };
  if (!cat) return fail();
  const q = (params.get('q') || '').slice(0, 80);
  const terms = [...new Set([...queryTerms(q), ...queryTerms(translateQuery(q))])];
  const row = params.has('r') ? { y: parseFloat(params.get('r')), x: parseFloat(params.get('x')) } : null;
  const el = name => $(`[data-pdf-${name}]`, root);
  const els = {
    page: el('page'), total: el('total'), prev: el('prev'), next: el('next'), stage: el('stage'), wrap: el('wrap'),
    marks: el('marks'), find: el('find'), zoomIn: el('zoom-in'), zoomOut: el('zoom-out'), zoomLabel: el('zoom-label'),
    loading: el('loading'), printed: el('printed')
  };
  const canvas = $('canvas', root);
  el('title').textContent = cat.title;
  el('brand').textContent = brandLabel(cat.brand);
  el('sub').textContent = [cat.original, cat.language && `Em ${cat.language}`].filter(Boolean).join(' · ');
  document.title = `${cat.title} | ${brandLabel(cat.brand)} | Jund-Rol Rolamentos`;
  const dl = el('download');
  dl.href = cat.file;
  dl.setAttribute('download', cat.file.split('/').pop());
  const search = $('[data-pdf-search]', root);
  if (search) search.dataset.catalog = cat.id;
  if (q) { const back = el('back'); back.href = `/catalogos/?q=${encodeURIComponent(q)}`; back.hidden = false; }

  let pdfjs, doc;
  try {
    pdfjs = await import('/assets/pdfjs/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.mjs';
    // Range requests: only the pages being viewed are downloaded, not the whole file.
    doc = await pdfjs.getDocument({
      url: cat.file, cMapUrl: '/assets/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/pdfjs/standard_fonts/',
      wasmUrl: '/assets/pdfjs/wasm/', iccUrl: '/assets/pdfjs/iccs/', disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144
    }).promise;
  } catch { return fail(); }

  let current = Math.min(Math.max(parseInt(params.get('p'), 10) || 1, 1), doc.numPages);
  // On a phone, a highlighted table row opens zoomed in so the row can be read.
  let zoom = row && els.stage.clientWidth < 700 ? 2.5 : 1;
  let task = null, focusRow = row;
  els.total.textContent = doc.numPages;
  els.page.max = doc.numPages;

  async function show(n, { scroll = true } = {}) {
    if (n !== current) focusRow = null;
    current = Math.min(Math.max(n, 1), doc.numPages);
    els.page.value = current;
    els.prev.disabled = current === 1;
    els.next.disabled = current === doc.numPages;
    const printed = cat.labels?.[current - 1];
    els.printed.textContent = printed ? `Página impressa ${printed}` : '';
    els.zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    const u = new URL(location.href);
    u.searchParams.set('p', current);
    if (!focusRow) { u.searchParams.delete('r'); u.searchParams.delete('x'); }
    history.replaceState(null, '', u);
    els.loading.hidden = false;
    const page = await doc.getPage(current);
    const base = page.getViewport({ scale: 1 });
    const fit = Math.max(260, els.stage.clientWidth - 2) / base.width;
    const viewport = page.getViewport({ scale: fit * zoom });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    task?.cancel();
    const w = Math.floor(viewport.width), h = Math.floor(viewport.height);
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    for (const x of [canvas, els.wrap]) { x.style.width = `${w}px`; x.style.height = `${h}px`; }
    task = page.render({ canvasContext: canvas.getContext('2d'), canvas, viewport, transform: dpr === 1 ? null : [dpr, 0, 0, dpr, 0, 0] });
    try { await task.promise; } catch { return; }
    els.loading.hidden = true;
    els.marks.replaceChildren();
    let first = null;
    const mark = (x, y, width, height, cls) => {
      const s = document.createElement('span');
      s.className = cls;
      Object.assign(s.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
      els.marks.append(s);
      return s;
    };
    if (focusRow) {
      // The whole table row, so the dimensions and variants of the number can be read across.
      const [, top] = viewport.convertToViewportPoint(0, focusRow.y + 6.5);
      const [, bottom] = viewport.convertToViewportPoint(0, focusRow.y - 1.8);
      mark(0, top, w, bottom - top, 'pdf-row');
      const [cx] = viewport.convertToViewportPoint(focusRow.x, focusRow.y);
      first = mark(cx - 4, top - 2, 70 * viewport.scale, bottom - top + 4, 'pdf-mark');
    }
    if (terms.length) {
      const strong = terms.filter(t => t.length >= 3 || /\d/.test(t));
      const tc = await page.getTextContent();
      const use = strong.length ? strong : terms;
      const scored = tc.items.map(item => {
        const f = fold(item.str || '').replace(/[^a-z0-9]/g, '');
        return [item, f ? use.filter(t => f.includes(t)).length : 0];
      });
      // With several words, mark only the text that holds the most of them (the phrase, not every "bearings").
      const top = Math.max(0, ...scored.map(x => x[1]));
      for (const [item, n] of scored) {
        if (!n || n < top) continue;
        const tx = pdfjs.Util.transform(viewport.transform, item.transform);
        const ih = Math.hypot(tx[2], tx[3]);
        const s = mark(tx[4] - 1, tx[5] - ih, item.width * viewport.scale + 2, ih * 1.2, 'pdf-mark');
        if (!focusRow) first ||= s;
      }
    }
    els.find.hidden = !q;
    if (q) els.find.textContent = first ? `“${q}” destacado nesta página.` : `Você está na página do resultado para “${q}”.`;
    if (scroll && first) first.scrollIntoView({ block: 'center', inline: 'center' });
  }

  els.prev.addEventListener('click', () => show(current - 1, { scroll: false }));
  els.next.addEventListener('click', () => show(current + 1, { scroll: false }));
  els.page.addEventListener('change', () => show(parseInt(els.page.value, 10) || 1, { scroll: false }));
  els.zoomIn.addEventListener('click', () => { zoom = Math.min(zoom + 0.5, 4); show(current, { scroll: false }); });
  els.zoomOut.addEventListener('click', () => { zoom = Math.max(zoom - 0.5, 1); show(current, { scroll: false }); });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, button')) return;
    if (e.key === 'ArrowRight') show(current + 1, { scroll: false });
    if (e.key === 'ArrowLeft') show(current - 1, { scroll: false });
  });
  let lastWidth = els.stage.clientWidth;
  window.addEventListener('resize', () => {
    if (Math.abs(els.stage.clientWidth - lastWidth) < 40) return;
    lastWidth = els.stage.clientWidth;
    show(current, { scroll: false });
  });
  await show(current);
}

const viewer = $('[data-pdf-viewer]');
document.querySelectorAll('[data-pdf-search]').forEach(f => { if (!viewer || !viewer.contains(f)) initSearch(f); });
if (viewer) initViewer(viewer).then(() => viewer.querySelectorAll('[data-pdf-search]').forEach(initSearch));
