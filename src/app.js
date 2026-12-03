// Browser behaviour for every page. Quote state lives in localStorage; nothing is sent to a server.
import {
  STORAGE_KEY, LEGACY_KEY, emptyQuote, cleanQuote, addProduct, setProductQty, removeProduct,
  addCustom, updateCustom, removeCustom, lineCount, hasContent, matches, normalize, quantity,
  validateQuote, buildMessage, whatsappUrl
} from './core.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Conversion events (never carry typed content) ---------- */
function track(name, detail = {}) {
  const payload = { event: name, page: location.pathname, ...detail };
  try { (window.dataLayer = window.dataLayer || []).push(payload); } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent('jundrol:conversion', { detail: payload }));
}
document.addEventListener('click', e => {
  const link = e.target.closest('[data-track]');
  if (link) track(link.dataset.track, { location: link.closest('header, footer, main section, aside, .floating-wa')?.className.split(' ')[0] || '' });
});

/* ---------- Product data ---------- */
let catalogPromise;
function loadCatalog() {
  catalogPromise ||= fetch('/assets/products.json').then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }).then(d => ({ ...d, ids: new Set(d.products.map(p => p.id)), byId: new Map(d.products.map(p => [p.id, p])) }));
  return catalogPromise;
}

/* ---------- Quote storage ---------- */
function readRaw() {
  try {
    const v2 = localStorage.getItem(STORAGE_KEY);
    if (v2) return JSON.parse(v2);
    const v1 = localStorage.getItem(LEGACY_KEY);
    if (v1) return JSON.parse(v1);
  } catch { /* storage blocked or corrupt */ }
  return emptyQuote();
}
// Without the product list we keep every product id we find; the quote page cleans them later.
function readQuote(ids) {
  const raw = readRaw();
  if (ids) return cleanQuote(raw, ids);
  const all = Array.isArray(raw) ? raw : (raw.products || []);
  return cleanQuote(raw, all.map(p => p && p.id));
}
function saveQuote(quote) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quote));
    localStorage.removeItem(LEGACY_KEY);
  } catch { toast('Não foi possível salvar a lista neste navegador. Verifique se o armazenamento está permitido.'); }
  updateBadge(quote);
}
function updateBadge(quote = readQuote(), bump = false) {
  const n = lineCount(quote);
  for (const badge of $$('[data-quote-count]')) {
    badge.textContent = n;
    badge.hidden = n === 0;
    if (bump && !reducedMotion) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
  }
  for (const link of $$('[data-quote-link]')) link.setAttribute('aria-label', n ? `Lista de orçamento: ${n} ${n === 1 ? 'item' : 'itens'}` : 'Lista de orçamento vazia');
}
window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) { updateBadge(); renderQuote?.(); } });

/* ---------- Toast ---------- */
let toastTimer;
function toast(message, link) {
  const el = $('.toast');
  if (!el) return;
  el.replaceChildren(document.createTextNode(message));
  if (link) {
    const a = document.createElement('a');
    a.href = link.href; a.textContent = link.text;
    el.append(a);
  }
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
}

/* ---------- Header menu ---------- */
function initMenu() {
  const btn = $('.menu-toggle');
  const menu = $('#menu-movel');
  if (!btn || !menu) return;
  const label = $('.sr-only', btn);
  const set = open => {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    $('use', btn).setAttribute('href', open ? '#i-close' : '#i-menu');
  };
  btn.addEventListener('click', () => set(menu.hidden));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); }
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  window.matchMedia('(min-width: 1021px)').addEventListener('change', e => { if (e.matches) set(false); });
}

/* ---------- Add to quote ---------- */
function initAddButtons() {
  document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const id = btn.dataset.add;
    const qtyInput = btn.dataset.qtyFrom && document.getElementById(btn.dataset.qtyFrom);
    const qty = quantity(qtyInput ? qtyInput.value : 1);
    let ids;
    try { ids = (await loadCatalog()).ids; } catch { ids = new Set([id]); }
    const before = readQuote(ids);
    const isFirst = lineCount(before) === 0;
    const next = addProduct(before, id, qty, ids);
    saveQuote(next);
    updateBadge(next, true);
    if (isFirst) track('quote_start', { source: 'product' });
    track('quote_add', { product: id, qty });
    btn.classList.add('added');
    const name = btn.closest('[data-product]')?.querySelector('.product-name')?.textContent.trim() || $('.detail-info h1')?.textContent.trim() || 'Item';
    toast(`${name} adicionado à lista (${qty} un.). `, { href: '/orcamento/', text: 'Ver orçamento' });
  });
}

/* ---------- Steppers ---------- */
function initSteppers(root = document) {
  for (const stepper of $$('[data-stepper]', root)) {
    if (stepper.dataset.ready) continue;
    stepper.dataset.ready = '1';
    const input = $('input', stepper);
    stepper.addEventListener('click', e => {
      const b = e.target.closest('[data-step]');
      if (!b) return;
      input.value = quantity(quantity(input.value) + Number(b.dataset.step));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    input.addEventListener('blur', () => { input.value = quantity(input.value); });
  }
}

/* ---------- Catalogue filters ---------- */
const PAGE = 24;
function initCatalogue() {
  const root = $('[data-catalogue]');
  if (!root) return;
  const form = $('[data-filters]', root);
  const results = $('[data-results]', root);
  const cards = $$('.product-card', results);
  const status = $('[data-results-status]', root);
  const moreWrap = $('[data-more-wrap]', root);
  const empty = $('[data-empty]', root);
  const fixedCategory = root.dataset.category;
  const fields = { q: form.elements.q, categoria: form.elements.categoria, familia: form.elements.familia, marca: form.elements.marca };
  let limit = PAGE;
  let data;

  const params = new URLSearchParams(location.search);
  for (const [key, el] of Object.entries(fields)) {
    if (!el) continue;
    const v = params.get(key);
    if (!v) continue;
    if (el.tagName === 'SELECT') {
      const opt = [...el.options].find(o => normalize(o.value) === normalize(v));
      if (opt) el.value = opt.value;
    } else el.value = v.slice(0, 120);
  }

  function state() {
    return {
      q: fields.q.value.trim(),
      category: fixedCategory || fields.categoria?.value || '',
      family: fields.familia?.value || '',
      brand: fields.marca?.value || ''
    };
  }
  function syncUrl(s) {
    const p = new URLSearchParams();
    if (s.q) p.set('q', s.q);
    if (!fixedCategory && s.category) p.set('categoria', s.category);
    if (s.family) p.set('familia', s.family);
    if (s.brand) p.set('marca', s.brand);
    const qs = p.toString();
    history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
  }
  function apply({ resetLimit = true } = {}) {
    if (!data) return;
    if (resetLimit) limit = PAGE;
    const s = state();
    const matched = new Set(data.products.filter(p => matches(p, s)).map(p => p.id));
    let shown = 0;
    for (const card of cards) {
      const ok = matched.has(card.dataset.product);
      if (ok) shown += 1;
      card.hidden = !ok || shown > limit;
    }
    const total = matched.size;
    const filtered = s.q || s.family || s.brand || (!fixedCategory && s.category);
    status.textContent = total === 0 ? 'Nenhum resultado.'
      : `${total} ${total === 1 ? 'família ou série encontrada' : 'famílias e séries encontradas'}${filtered ? ' para os filtros escolhidos' : ' no catálogo'}${total > limit ? ` · mostrando ${limit}` : ''}`;
    moreWrap.hidden = total <= limit;
    empty.hidden = total !== 0;
    results.hidden = total === 0;
    syncUrl(s);
  }
  let timer;
  form.addEventListener('input', e => {
    clearTimeout(timer);
    timer = setTimeout(apply, e.target.type === 'search' ? 180 : 0);
  });
  form.addEventListener('submit', e => { e.preventDefault(); apply(); });
  form.addEventListener('reset', () => setTimeout(apply, 0));
  $$('[data-clear]', root).forEach(b => { if (b.type !== 'reset') b.addEventListener('click', () => { form.reset(); fields.q.focus(); }); });
  $('[data-more]', root).addEventListener('click', () => {
    const before = cards.filter(c => !c.hidden).length;
    limit += PAGE;
    apply({ resetLimit: false });
    cards.filter(c => !c.hidden)[before]?.querySelector('.product-name a')?.focus();
  });
  $('[data-empty-quote]', root).addEventListener('click', e => {
    e.preventDefault();
    const s = state();
    const quote = readQuote();
    const isFirst = lineCount(quote) === 0;
    const { quote: next } = addCustom(quote, { description: s.q });
    saveQuote(next);
    if (isFirst) track('quote_start', { source: 'not_found' });
    location.href = '/orcamento/';
  });

  status.textContent = 'Carregando filtros…';
  loadCatalog().then(d => { data = d; apply(); }).catch(() => {
    status.textContent = 'Não foi possível carregar a busca. Todos os itens estão listados abaixo; tente recarregar a página.';
    for (const el of form.elements) el.disabled = el.tagName !== 'BUTTON' ? true : el.disabled;
  });
}

/* ---------- Quick consultation (home) and query-string hand-off ---------- */
function initQuickForm() {
  const form = $('[data-quick-form]');
  if (!form) return;
  const err = $('[data-quick-error]', form);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const description = form.elements.description.value.trim();
    if (!description) {
      err.textContent = 'Informe o código ou uma descrição da peça.';
      err.hidden = false;
      form.elements.description.setAttribute('aria-invalid', 'true');
      form.elements.description.focus();
      return;
    }
    const quote = readQuote();
    const isFirst = lineCount(quote) === 0;
    const { quote: next } = addCustom(quote, { description, qty: form.elements.qty.value });
    saveQuote(next);
    if (isFirst) track('quote_start', { source: 'quick_form' });
    location.href = '/orcamento/';
  });
  form.elements.description.addEventListener('input', () => { err.hidden = true; form.elements.description.removeAttribute('aria-invalid'); });
}

/* ---------- Quote page ---------- */
let renderQuote;
function initQuotePage() {
  const app = $('[data-quote-app]');
  if (!app) return;
  const productsList = $('[data-quote-products]', app);
  const customList = $('[data-quote-custom]', app);
  const emptyBox = $('[data-quote-empty]', app);
  const loading = $('[data-quote-loading]', app);
  const form = $('[data-quote-form]', app);
  const review = $('[data-review]', app);
  const preview = $('[data-message]', review);
  const send = $('[data-send]', review);
  const afterSend = $('[data-after-send]', review);
  const tpl = $('#custom-item-tpl');
  let data;

  const errorFor = field => $(`[data-error-for="${field}"]`, app);
  function showErrors(errors) {
    for (const field of ['items', 'name', 'contact']) {
      const el = errorFor(field);
      const err = errors.find(x => x.field === field);
      el.hidden = !err;
      el.textContent = err ? err.message : '';
      const input = form.elements[field];
      if (input) err ? input.setAttribute('aria-invalid', 'true') : input.removeAttribute('aria-invalid');
    }
  }
  const contact = () => ({
    name: form.elements.name.value, contact: form.elements.contact.value, company: form.elements.company.value,
    city: form.elements.city.value, notes: form.elements.notes.value, hasPhotos: form.elements.hasPhotos.checked
  });

  function productRow(item) {
    const p = data.byId.get(item.id);
    const li = document.createElement('li');
    li.className = 'quote-item';
    li.dataset.id = item.id;
    li.innerHTML = `<img src="/assets/${p.image}" alt="" width="72" height="72" loading="lazy">
      <div><p class="quote-item-name"><a href="/produto/${p.id}/"></a></p><p class="quote-item-meta"></p></div>
      <div class="quote-item-actions">
        <div class="stepper" data-stepper>
          <button type="button" data-step="-1" aria-label="Diminuir quantidade"><svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg></button>
          <input type="number" inputmode="numeric" min="1" max="9999">
          <button type="button" data-step="1" aria-label="Aumentar quantidade"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></button>
        </div>
        <button type="button" class="icon-btn" data-remove><svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg><span class="sr-only">Remover</span></button>
      </div>`;
    $('.quote-item-name a', li).textContent = p.name;
    $('.quote-item-meta', li).textContent = [p.brand, p.family].filter(Boolean).join(' · ');
    const input = $('input', li);
    input.value = item.qty;
    input.setAttribute('aria-label', `Quantidade de ${p.name}`);
    $('[data-remove] .sr-only', li).textContent = `Remover ${p.name}`;
    input.addEventListener('change', () => { saveQuote(setProductQty(readQuote(data.ids), item.id, input.value)); hideReview(); });
    $('[data-remove]', li).addEventListener('click', () => {
      saveQuote(removeProduct(readQuote(data.ids), item.id));
      render();
      toast(`${p.name} removido da lista.`);
      (productsList.querySelector('input') || $('[data-add-custom]', app)).focus();
    });
    return li;
  }

  let customCount = 0;
  function customRow(item) {
    const li = tpl.content.firstElementChild.cloneNode(true);
    li.dataset.uid = item.uid;
    customCount += 1;
    for (const input of $$('[data-f]', li)) {
      const id = `cf-${customCount}-${input.dataset.f}`;
      input.id = id;
      input.previousElementSibling.htmlFor = id;
      input.value = item[input.dataset.f] ?? '';
      input.addEventListener('input', () => {
        saveQuote(updateCustom(readQuote(data.ids), item.uid, { [input.dataset.f]: input.value }));
        hideReview();
        if (hasContent(readQuote(data.ids).custom.find(c => c.uid === item.uid) || {})) errorFor('items').hidden = true;
      });
    }
    $('[data-remove-custom]', li).addEventListener('click', () => {
      saveQuote(removeCustom(readQuote(data.ids), item.uid));
      render();
      toast('Peça removida da lista.');
      $('[data-add-custom]', app).focus();
    });
    return li;
  }

  function render() {
    const quote = readQuote(data.ids);
    productsList.replaceChildren(...quote.products.map(productRow));
    customList.replaceChildren(...quote.custom.map(customRow));
    initSteppers(productsList);
    emptyBox.hidden = quote.products.length + quote.custom.length > 0;
    updateBadge(quote);
  }
  renderQuote = () => { if (data && document.activeElement?.closest('[data-quote-custom]') == null) render(); };

  function hideReview() {
    if (!review.hidden) { review.hidden = true; afterSend.hidden = true; }
  }

  $('[data-add-custom]', app).addEventListener('click', () => {
    const quote = readQuote(data.ids);
    const isFirst = lineCount(quote) === 0 && quote.custom.length === 0;
    const { quote: next, uid } = addCustom(quote, {});
    saveQuote(next);
    if (isFirst) track('quote_start', { source: 'custom_item' });
    render();
    hideReview();
    $(`[data-uid="${uid}"] input`, customList)?.focus();
  });

  form.addEventListener('input', e => {
    hideReview();
    if (e.target.name === 'name' || e.target.name === 'contact') {
      const el = errorFor(e.target.name);
      if (!el.hidden) showErrors(validateQuote(readQuote(data.ids), contact()).filter(x => x.field !== 'items' && !errorFor(x.field).hidden));
    }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const quote = readQuote(data.ids);
    const c = contact();
    const errors = validateQuote(quote, c);
    showErrors(errors);
    if (errors.length) {
      const first = errors[0].field;
      if (first === 'items') ($('[data-quote-custom] input', app) || $('[data-add-custom]', app)).focus();
      else form.elements[first].focus();
      return;
    }
    // Drop custom rows that were left blank so the message stays clean.
    const clean = { ...quote, custom: quote.custom.filter(hasContent) };
    if (clean.custom.length !== quote.custom.length) { saveQuote(clean); render(); }
    const message = buildMessage(clean, data.products, c);
    preview.textContent = message;
    const url = whatsappUrl(data.whatsapp, message);
    send.href = url;
    $('[data-send-again]', review).href = url;
    afterSend.hidden = true;
    review.hidden = false;
    review.focus();
    review.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    track('quote_review', { items: lineCount(clean), has_photos: c.hasPhotos });
  });
  send.addEventListener('click', () => {
    track('quote_whatsapp_open', { items: lineCount(readQuote(data.ids)) });
    afterSend.hidden = false;
  });
  $('[data-edit]', review).addEventListener('click', () => { review.hidden = true; form.elements.name.focus(); });
  $('[data-copy]', review).addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(preview.textContent); toast('Mensagem copiada.'); }
    catch {
      const range = document.createRange(); range.selectNodeContents(preview);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      toast('Selecione e copie o texto destacado.');
    }
  });
  $('[data-clear-quote]', review).addEventListener('click', () => {
    if (!confirm('Limpar a lista de orçamento deste navegador?')) return;
    saveQuote(emptyQuote());
    render();
    review.hidden = true;
    toast('Lista limpa.');
  });

  loadCatalog().then(d => {
    data = d;
    // Old links: /orcamento/?codigo=...&qtd=... or ?produto=id
    const params = new URLSearchParams(location.search);
    const code = params.get('codigo') || params.get('descricao');
    const prod = params.get('produto');
    if (code || prod) {
      let quote = readQuote(d.ids);
      if (prod && d.ids.has(prod)) quote = addProduct(quote, prod, params.get('qtd') || 1, d.ids);
      if (code) quote = addCustom(quote, { description: code.slice(0, 200), code: params.get('codigo') ? code.slice(0, 150) : '', qty: params.get('qtd') || 1 }).quote;
      saveQuote(quote);
      history.replaceState(null, '', location.pathname);
    } else if (localStorage.getItem?.(LEGACY_KEY)) {
      saveQuote(readQuote(d.ids)); // migrate v1
    }
    loading.hidden = true;
    render();
  }).catch(() => {
    loading.textContent = 'Não foi possível carregar a lista. Verifique a conexão e recarregue a página. Você também pode falar direto pelo WhatsApp.';
    loading.classList.add('field-error');
  });
}

/* ---------- Catalogue reader ---------- */
function initReader() {
  const root = $('[data-reader]');
  if (!root) return;
  const toc = $('[data-doc-results]', root);
  const status = $('[data-doc-status]', root);
  const select = $('[data-doc-select]', root);
  const img = $('[data-doc-img]', root);
  const links = $$('[data-doc-link]', root);
  const quote = $('[data-doc-quote]', root);
  const input = $('#doc-q', root);
  const total = select.options.length;
  const titles = new Map([...select.options].map(o => [Number(o.value), o.textContent.split(' · ').slice(1).join(' · ')]));
  let index = null;
  let current = 1;

  function show(n, { focus = false, push = true } = {}) {
    n = Math.max(1, Math.min(total, Number(n) || 1));
    current = n;
    const pad = String(n).padStart(2, '0');
    img.src = `/assets/catalogo-p${pad}.webp`;
    img.alt = `Catálogo Jund-Rol, página ${n} de ${total}: ${titles.get(n) || ''}`;
    links.forEach(a => { a.href = `/assets/catalogo-jundrol.pdf#page=${n}`; });
    select.value = String(n);
    quote.href = `/orcamento/?descricao=${encodeURIComponent(`Item do catálogo, página ${n} (${titles.get(n) || ''})`)}`;
    $$('[data-doc-page]', toc).forEach(b => b.setAttribute('aria-current', String(Number(b.dataset.docPage) === n)));
    $$('[data-doc-step]', root).forEach(b => { b.disabled = (b.dataset.docStep === '-1' && n === 1) || (b.dataset.docStep === '1' && n === total); });
    if (push) {
      const p = new URLSearchParams(location.search);
      p.set('pagina', n);
      history.replaceState(null, '', `${location.pathname}?${p}`);
    }
    if (focus) $('.reader-page', root).scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function listPages(pages, terms = []) {
    toc.replaceChildren(...pages.map(d => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.docPage = d.number;
      const num = document.createElement('span'); num.textContent = d.number;
      b.append(num, document.createTextNode(d.title || titles.get(d.number) || `Página ${d.number}`));
      if (terms.length && d.text) {
        const text = d.text.replace(/\s+/g, ' ');
        const pos = normalize(text).indexOf(terms[0]);
        if (pos >= 0) {
          const small = document.createElement('small');
          small.textContent = `…${text.slice(Math.max(0, pos - 30), pos + 60).trim()}…`;
          b.append(small);
        }
      }
      li.append(b);
      return li;
    }));
    $$('[data-doc-page]', toc).forEach(b => b.setAttribute('aria-current', String(Number(b.dataset.docPage) === current)));
  }

  async function search(q) {
    const terms = normalize(q).split(/\s+/).filter(Boolean);
    $$('[data-doc-term]', root).forEach(b => b.setAttribute('aria-pressed', String(normalize(b.dataset.docTerm) === normalize(q))));
    if (!terms.length) {
      status.textContent = 'Selecione uma página ou pesquise um termo.';
      listPages([...titles].map(([number, title]) => ({ number, title })));
      return;
    }
    status.textContent = 'Pesquisando…';
    try {
      index ||= await fetch('/assets/document-index.json').then(r => { if (!r.ok) throw new Error(); return r.json(); });
    } catch {
      status.textContent = 'Não foi possível carregar a busca do catálogo. Navegue pelas páginas ou baixe o PDF.';
      return;
    }
    const compact = s => s.replace(/[^a-z0-9]/g, '');
    const found = index.filter(d => {
      const t = normalize(`${d.title} ${d.text}`);
      return terms.every(term => t.includes(term)) || (compact(normalize(q)).length > 2 && compact(t).includes(compact(normalize(q))));
    });
    status.textContent = found.length ? `“${q}” aparece em ${found.length} ${found.length === 1 ? 'página' : 'páginas'}.`
      : `Nenhuma página do catálogo menciona “${q}”. Tente outro termo ou consulte a equipe pelo WhatsApp.`;
    listPages(found, terms);
    if (found.length) show(found[0].number, { push: true });
  }

  toc.addEventListener('click', e => { const b = e.target.closest('[data-doc-page]'); if (b) show(b.dataset.docPage, { focus: window.innerWidth < 900 }); });
  select.addEventListener('change', () => show(select.value));
  $$('[data-doc-step]', root).forEach(b => b.addEventListener('click', () => show(current + Number(b.dataset.docStep))));
  $('[data-doc-search]', root).addEventListener('submit', e => { e.preventDefault(); search(input.value.trim()); });
  let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => search(input.value.trim()), 250); });
  $$('[data-doc-term]', root).forEach(b => b.addEventListener('click', () => { input.value = b.dataset.docTerm; search(b.dataset.docTerm); }));

  const params = new URLSearchParams(location.search);
  show(params.get('pagina') || 1, { push: false });
  if (params.get('q')) { input.value = params.get('q').slice(0, 120); search(input.value); }
  if (params.get('pagina')) root.scrollIntoView({ block: 'start' });
}

/* ---------- Video dialog ---------- */
function initVideos() {
  const dialog = $('[data-video-dialog]');
  if (!dialog) return;
  const frame = $('[data-video-frame]', dialog);
  let opener;
  const close = () => { frame.replaceChildren(); if (dialog.open) dialog.close(); };
  document.addEventListener('click', e => {
    const card = e.target.closest('[data-video]');
    if (!card) return;
    opener = card;
    const id = card.dataset.video;
    $('#video-dialog-title').textContent = card.dataset.title;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    iframe.title = card.dataset.title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
    $('[data-video-source]', dialog).href = `https://www.youtube.com/watch?v=${id}`;
    dialog.showModal();
  });
  $('[data-video-close]', dialog).addEventListener('click', close);
  dialog.addEventListener('close', () => { frame.replaceChildren(); opener?.focus(); });
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
}

/* ---------- Map ---------- */
function initMap() {
  const btn = $('[data-load-map]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const box = $('[data-map]');
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Rua Fortunato Mori, 502, Vila Vianelo, Jundiaí - SP, 13207-150') + '&output=embed';
    iframe.title = 'Mapa: Jund-Rol Rolamentos, Rua Fortunato Mori, 502, Jundiaí';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    box.replaceChildren(iframe);
    iframe.focus();
  });
}

/* ---------- Hero video ---------- */
function initHeroVideo() {
  const media = $('[data-hero-media]');
  if (!media) return;
  const video = $('video', media);
  const toggle = $('[data-video-toggle]', media);
  const saveData = navigator.connection?.saveData;
  const wide = window.matchMedia('(min-width: 901px)').matches;
  if (reducedMotion || saveData || !wide || !video) return;
  video.preload = 'auto';
  video.load();
  video.addEventListener('canplay', () => {
    video.hidden = false;
    toggle.hidden = false;
    video.play().catch(() => { video.hidden = true; toggle.hidden = true; });
  }, { once: true });
  video.addEventListener('error', () => { video.hidden = true; toggle.hidden = true; });
  toggle.addEventListener('click', () => {
    const playing = !video.paused;
    if (playing) video.pause(); else video.play();
    toggle.setAttribute('aria-pressed', String(playing));
    $('use', toggle).setAttribute('href', playing ? '#i-play' : '#i-pause');
    $('span', toggle).textContent = playing ? 'Reproduzir animação' : 'Pausar animação';
  });
}

initMenu();
updateBadge();
initAddButtons();
initSteppers();
initCatalogue();
initQuickForm();
initQuotePage();
initReader();
initVideos();
initMap();
initHeroVideo();
