// Full-text search index for the PDF catalogues in src/catalogs.mjs. Runs before build.mjs.
// Text comes from each page's text layer; pages with no text (scanned images) are read with OCR
// (tesseract.js, Portuguese + English). Output, copied to dist by build.mjs:
//   assets/busca/meta.json         catalogues with page count, file size, printed page numbers and section titles
//   assets/busca/idx/<ab>.json     term postings, sharded by the first two characters of the term
//   assets/busca/head.json         postings of the section titles, to rank pages of the right section first
//   assets/busca/cod/<ab>.json     bearing numbers read from the tables, with variants and dimensions
//   assets/busca/txt/<id>-<n>.json page texts (one table row per line) in chunks, for result snippets
//   assets/pdfjs/                  pdf.js for the page viewer
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { CATALOGS } from './src/catalogs.mjs';
import { tokens, shardKey, codeKey } from './src/search-core.js';
import { toLines, lineText, printedLabels, heading, tableRows } from './src/catalog-tables.mjs';

const require = createRequire(import.meta.url);
const OUT = 'assets/busca';
const CACHE = 'node_modules/.cache/jundrol-catalogs';
const CHUNK = 10;
const PDFJS = path.dirname(require.resolve('pdfjs-dist/package.json'));
const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const dirUrl = d => path.join(PDFJS, d) + '/';

fs.rmSync(OUT, { recursive: true, force: true });
for (const d of [`${OUT}/txt`, CACHE, 'assets/catalogos']) fs.mkdirSync(d, { recursive: true });

// pdf.js for the browser viewer: legacy build for older phones, plus the data it needs for some PDFs.
fs.rmSync('assets/pdfjs', { recursive: true, force: true });
fs.mkdirSync('assets/pdfjs', { recursive: true });
for (const f of ['pdf.min.mjs', 'pdf.worker.min.mjs']) fs.copyFileSync(path.join(PDFJS, 'legacy/build', f), path.join('assets/pdfjs', f));
for (const d of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) if (fs.existsSync(path.join(PDFJS, d))) fs.cpSync(path.join(PDFJS, d), path.join('assets/pdfjs', d), { recursive: true });

const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');

// A Google Drive share link ("/file/d/<id>/view") is turned into its direct download address.
const directUrl = url => {
  const id = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]{20,})/.exec(url)?.[1];
  return id ? `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t` : url;
};

async function download(url, want) {
  url = directUrl(url);
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; JundRol-site-build)' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (want && sha1(buf) !== want) throw new Error(`checksum mismatch ${sha1(buf)}`);
      if (buf.subarray(0, 5).toString() !== '%PDF-') throw new Error('not a PDF');
      return buf;
    } catch (e) {
      if (i === 3) throw new Error(`download failed ${url}: ${e.message}`);
      await new Promise(r => setTimeout(r, 2000 * i));
    }
  }
}

let worker;
async function ocr(page) {
  if (!worker) {
    const tess = `${CACHE}/tessdata`;
    fs.mkdirSync(tess, { recursive: true });
    for (const lang of ['por', 'eng']) {
      const src = path.join(path.dirname(require.resolve(`@tesseract.js-data/${lang}/package.json`)), '4.0.0_best_int', `${lang}.traineddata.gz`);
      fs.copyFileSync(src, `${tess}/${lang}.traineddata.gz`);
    }
    const { createWorker } = await import('tesseract.js');
    worker = await createWorker(['por', 'eng'], 1, { langPath: path.resolve(tess), cachePath: path.resolve(tess), gzip: true });
  }
  // About 200 dpi: enough for small catalogue print without making OCR slow.
  const viewport = page.getViewport({ scale: 2.8 });
  const { createCanvas } = require('@napi-rs/canvas');
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport }).promise;
  const { data } = await worker.recognize(canvas.toBuffer('image/png'));
  return data.text;
}

const clean = s => s.replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();

async function readPages(buf) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buf), cMapUrl: dirUrl('cmaps'), cMapPacked: true,
    standardFontDataUrl: dirUrl('standard_fonts'), wasmUrl: dirUrl('wasm'), iccUrl: dirUrl('iccs'),
    useSystemFonts: false, isEvalSupported: false, verbosity: 0
  }).promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const lines = toLines((await page.getTextContent()).items);
    let text = clean(lines.map(lineText).join('\n'));
    let viaOcr = false;
    if ((text.match(/[A-Za-z0-9]/g) || []).length < 25) {
      const t = clean(await ocr(page));
      if (t.length > text.length) { text = t; viaOcr = true; }
    }
    const legend = /Shielded/.test(text) && /Sealed/.test(text);
    pages.push({ text, ocr: viaOcr, labels: viaOcr ? [] : printedLabels(lines), heading: viaOcr ? '' : heading(lines), rows: viaOcr ? [] : tableRows(lines), legend });
    page.cleanup();
  }
  await doc.destroy();
  return pages;
}

const meta = [];
const postings = new Map();
const headPostings = {};
const codes = new Map();
const addCode = (key, entry) => {
  if (key.length < 3) return;
  if (!codes.has(key)) codes.set(key, []);
  const list = codes.get(key);
  // The same number can be printed twice on a page (e.g. standard and high-performance rows): keep the first.
  if (!list.some(e => e[0] === entry[0] && e[1] === entry[1] && e[3] === entry[3])) list.push(entry);
};
for (const c of CATALOGS) {
  // Position in meta.json, used in the postings; a catalogue without a source yet is left out.
  const ci = meta.length;
  let file = c.file;
  if (!file) {
    file = `assets/catalogos/${c.id}.pdf`;
    if (!c.url && !(c.sha1 && fs.existsSync(file) && sha1(fs.readFileSync(file)) === c.sha1)) { console.log('CATALOG', c.id, 'skipped: no url yet'); continue; }
    if (!fs.existsSync(file) || (c.sha1 && sha1(fs.readFileSync(file)) !== c.sha1)) fs.writeFileSync(file, await download(c.url, c.sha1));
  }
  const buf = fs.readFileSync(file);
  const hash = sha1(buf);
  // The cache is keyed by the file's checksum, so a replaced PDF is always read again.
  const cached = `${CACHE}/${hash}-v2.json`;
  const suppliedCache = `content/catalog-cache/${hash}-v2.json`;
  const cacheFile = fs.existsSync(cached) ? cached : suppliedCache;
  const pages = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : await readPages(buf);
  fs.writeFileSync(cached, JSON.stringify(pages));
  const ocrPages = pages.filter(p => p.ocr).length;
  const rowCount = pages.reduce((n, p) => n + p.rows.length, 0);
  console.log('CATALOG', c.id, hash, `${pages.length} pages`, `${ocrPages} OCR`, `${rowCount} table rows`);
  meta.push({
    id: c.id, brand: c.brand, title: c.title, original: c.original || '', language: c.language || '', file: '/' + file, pages: pages.length, bytes: buf.length, ocrPages,
    covers: c.covers || [], labels: pages.map(p => p.labels.join(' · ')), headings: pages.map(p => p.heading)
  });
  for (let i = 0; i < pages.length; i += CHUNK)
    fs.writeFileSync(`${OUT}/txt/${c.id}-${i / CHUNK}.json`, JSON.stringify(pages.slice(i, i + CHUNK).map(p => p.text)));
  pages.forEach((p, k) => {
    const pageCode = ci * 10000 + k + 1;
    for (const t of new Set(tokens(p.text))) {
      if (!postings.has(t)) postings.set(t, []);
      postings.get(t).push(pageCode);
    }
    for (const t of new Set(tokens(p.heading))) (headPostings[t] ||= []).push(pageCode);
    for (const r of p.rows) {
      // [catalogue, page, number as printed, variant, d, D, B, row y, number x, legend on page]
      const base = [ci, k + 1, r.code, '', r.d, r.D, r.B, Math.round(r.y * 10) / 10, Math.round(r.x), p.legend ? 1 : 0];
      addCode(codeKey(r.code), base);
      // "HR 32208 J" is also found as "32208 J".
      const bare = r.code.replace(/^[A-Z]{1,4} (?=\d)/, '');
      if (bare !== r.code) addCode(codeKey(bare), base);
      for (const v of r.variants) addCode(codeKey(r.code + v), [...base.slice(0, 3), v, ...base.slice(4)]);
    }
  });
}
if (worker) await worker.terminate();

const writeShards = (dir, map) => {
  const shards = new Map();
  for (const [t, list] of map) {
    const k = shardKey(t);
    if (!shards.has(k)) shards.set(k, {});
    shards.get(k)[t] = list;
  }
  fs.mkdirSync(`${OUT}/${dir}`, { recursive: true });
  for (const [k, obj] of shards) fs.writeFileSync(`${OUT}/${dir}/${k}.json`, JSON.stringify(obj));
  return shards.size;
};
const termShards = writeShards('idx', postings);
const codeShards = writeShards('cod', codes);
fs.writeFileSync(`${OUT}/head.json`, JSON.stringify(headPostings));
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify({ chunk: CHUNK, catalogs: meta }));
console.log('SEARCH INDEX', `${postings.size} terms in ${termShards} shards`, `${codes.size} codes in ${codeShards} shards`);
