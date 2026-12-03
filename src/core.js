// Pure logic shared by the browser (assets/core.js) and the tests.
export const STORAGE_KEY = 'jundrol:quote:v2';
export const LEGACY_KEY = 'jundrol:quote:v1';

export const normalize = value => String(value ?? '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const quantity = value => Math.max(1, Math.min(9999, Math.trunc(Number(value)) || 1));

const clip = (value, max) => String(value ?? '').slice(0, max);

export const emptyQuote = () => ({ products: [], custom: [] });

function cleanCustom(item) {
  if (!item || typeof item !== 'object') return null;
  const clean = {
    uid: clip(item.uid, 40) || newUid(),
    description: clip(item.description, 200),
    code: clip(item.code, 150),
    measures: clip(item.measures, 200),
    application: clip(item.application, 300),
    qty: quantity(item.qty)
  };
  return clean;
}

let counter = 0;
export function newUid() {
  counter += 1;
  return `p${Date.now().toString(36)}${counter.toString(36)}`;
}

/** Accepts the v2 object or the v1 array ([{id, qty}]) and drops unknown products. */
export function cleanQuote(raw, productIds) {
  const ids = productIds instanceof Set ? productIds : new Set(productIds);
  const source = Array.isArray(raw) ? { products: raw, custom: [] } : (raw && typeof raw === 'object' ? raw : {});
  const merged = new Map();
  for (const item of Array.isArray(source.products) ? source.products : []) {
    if (item && ids.has(item.id)) merged.set(item.id, quantity((merged.get(item.id) || 0) + quantity(item.qty)));
  }
  const custom = (Array.isArray(source.custom) ? source.custom : []).map(cleanCustom).filter(Boolean).slice(0, 50);
  return { products: [...merged].map(([id, qty]) => ({ id, qty })), custom };
}

export function addProduct(quote, id, qty, productIds) {
  const next = cleanQuote(quote, productIds);
  if (!(productIds instanceof Set ? productIds : new Set(productIds)).has(id)) return next;
  const item = next.products.find(p => p.id === id);
  if (item) item.qty = quantity(item.qty + quantity(qty));
  else next.products.push({ id, qty: quantity(qty) });
  return next;
}

export function setProductQty(quote, id, qty) {
  return { ...quote, products: quote.products.map(p => p.id === id ? { ...p, qty: quantity(qty) } : p) };
}

export function removeProduct(quote, id) {
  return { ...quote, products: quote.products.filter(p => p.id !== id) };
}

export function addCustom(quote, fields = {}) {
  const item = cleanCustom({ ...fields, uid: newUid() });
  return { quote: { ...quote, custom: [...quote.custom, item] }, uid: item.uid };
}

export function updateCustom(quote, uid, fields) {
  return { ...quote, custom: quote.custom.map(c => c.uid === uid ? cleanCustom({ ...c, ...fields, uid }) : c) };
}

export function removeCustom(quote, uid) {
  return { ...quote, custom: quote.custom.filter(c => c.uid !== uid) };
}

/** Custom items only count once they describe something. */
export const hasContent = c => Boolean((c.description || c.code || c.measures).trim());

export const lineCount = quote => quote.products.length + quote.custom.filter(hasContent).length;

export const inCategory = (product, category) =>
  !category || product.category === category || (product.relatedCategories || []).includes(category);

export function searchText(product) {
  return normalize([product.name, product.brand, product.family, product.description,
    ...(product.references || []), ...(product.keywords || [])].join(' '));
}

export function matches(product, { q = '', category = '', brand = '', family = '' } = {}) {
  if (!inCategory(product, category)) return false;
  if (brand && normalize(product.brand) !== normalize(brand)) return false;
  if (family && normalize(product.family) !== normalize(family)) return false;
  const text = searchText(product);
  const compactText = text.replace(/[^a-z0-9]/g, '');
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  if (terms.every(term => text.includes(term))) return true;
  // "nas5010" or "6205-2rs" should still find "NAS 5010" style references.
  const compactQuery = normalize(q).replace(/[^a-z0-9]/g, '');
  return compactQuery.length > 2 && compactText.includes(compactQuery);
}

export function validContact(value) {
  const text = String(value || '').trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return true;
  const digits = text.replace(/\D/g, '');
  return !/[a-z]/i.test(text) && (digits.length === 10 || digits.length === 11 ||
    (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)));
}

/** Returns a list of {field, message}; empty when the quote can be reviewed. */
export function validateQuote(quote, contact) {
  const errors = [];
  if (!quote.products.length && !quote.custom.some(hasContent)) {
    errors.push({ field: 'items', message: 'Adicione um componente do catálogo ou descreva a peça que você procura.' });
  }
  if (String(contact.name || '').trim().length < 2) errors.push({ field: 'name', message: 'Informe seu nome.' });
  if (!validContact(contact.contact)) errors.push({ field: 'contact', message: 'Informe um telefone com DDD ou um e-mail válido.' });
  return errors;
}

export function buildMessage(quote, products, contact) {
  const byId = new Map(products.map(p => [p.id, p]));
  const lines = ['Olá, equipe Jund-Rol! Gostaria de consultar preço e disponibilidade.', ''];
  let n = 0;
  const catalogue = quote.products.map(item => byId.get(item.id) && [item, byId.get(item.id)]).filter(Boolean);
  if (catalogue.length) {
    lines.push('*Itens do catálogo*');
    for (const [item, p] of catalogue) {
      n += 1;
      lines.push(`${n}. ${p.name}${p.brand ? ` (${p.brand})` : ''} | Qtd: ${item.qty}`);
    }
    lines.push('');
  }
  const custom = quote.custom.filter(hasContent);
  if (custom.length) {
    lines.push('*Peças informadas*');
    for (const c of custom) {
      n += 1;
      lines.push(`${n}. ${c.description.trim() || 'Peça sem descrição'} | Qtd: ${c.qty}`);
      if (c.code.trim()) lines.push(`   Código/referência: ${c.code.trim()}`);
      if (c.measures.trim()) lines.push(`   Medidas: ${c.measures.trim()}`);
      if (c.application.trim()) lines.push(`   Aplicação: ${c.application.trim()}`);
    }
    lines.push('');
  }
  if (String(contact.notes || '').trim()) lines.push(`*Observações:* ${contact.notes.trim()}`, '');
  lines.push('*Contato*', `Nome: ${contact.name.trim()}`);
  if (String(contact.company || '').trim()) lines.push(`Empresa: ${contact.company.trim()}`);
  if (String(contact.city || '').trim()) lines.push(`Cidade/UF: ${contact.city.trim()}`);
  lines.push(`Telefone/e-mail: ${contact.contact.trim()}`);
  if (contact.hasPhotos) lines.push('', 'Vou enviar fotos ou documentos da peça nesta conversa.');
  return lines.join('\n');
}

export const whatsappUrl = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
