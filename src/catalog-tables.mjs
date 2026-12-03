// Reads a PDF page's text items as lines and table rows, keeping the columns of each row together.
// Used by catalog-index.mjs at build time.

const SUFFIXES = new Set(['Z', 'ZZ', 'V', 'VV', 'DU', 'DD', 'DDU', 'N', 'NR']);
const CODE = /^(?:[A-Z]{1,4}[ -]?)?(?:\d{2,6}\/\d{1,4}|\d{3,6})(?: ?[A-Z0-9/-]+)*$/;
const NUM = /^\d+(?:[.,]\d+)?$/;
const PREFIX = /^[A-Z]{1,4}$/;

// Group text items into lines (same baseline), left to right.
export function toLines(items) {
  const lines = [];
  for (const it of items) {
    const str = (it.str || '').replace(/\s+/g, ' ').trim();
    if (!str) continue;
    const x = it.transform[4], y = it.transform[5];
    let line = lines.find(l => Math.abs(l.y - y) < 1.6);
    if (!line) lines.push(line = { y, items: [] });
    line.items.push({ str, x, y, w: it.width });
  }
  lines.sort((a, b) => b.y - a.y);
  for (const l of lines) l.items.sort((a, b) => a.x - b.x);
  return lines;
}

export const lineText = l => l.items.map(i => i.str).join(' ');

// Printed page numbers ("C 022") at the foot of the page; a PDF page can hold two printed pages.
export function printedLabels(lines) {
  const out = [];
  for (const l of lines) {
    if (l.y > 45) continue;
    for (const i of l.items) {
      const m = /^([A-E]) ?(\d{3})$/.exec(i.str);
      if (m) out.push({ label: `${m[1]} ${m[2]}`, x: i.x });
    }
  }
  return out.sort((a, b) => a.x - b.x).map(o => o.label);
}

// The section title printed at the top of catalogue pages ("■ SINGLE-ROW DEEP GROOVE BALL BEARINGS").
export function heading(lines) {
  for (const l of lines.slice(0, 6)) {
    const i = l.items.findIndex(x => x.str === '■' || x.str.startsWith('■'));
    if (i >= 0) {
      const t = l.items.slice(i).map(x => x.str.replace('■', '')).join(' ').trim();
      const m = /^[A-Z][A-Z0-9 ,&()/·-]{6,}/.exec(t);
      // Drop a trailing page reference such as "B186".
      if (m) return m[0].trim().replace(/\s+[A-E] ?\d{3}$/, '');
    }
  }
  return '';
}

// Table rows: lines that start with numbers and hold a bearing number. The boundary dimensions are read
// by the x position of the d, D and B column headings; a row without d repeats the d of the row above,
// as the printed table does. Seal and shield variants (ZZ, VV, DDU, N, NR...) are read only from the
// columns printed right after the bearing number.
export function tableRows(lines) {
  const head = {};
  let rowsStarted = false, lastD = '';
  const rows = [];
  for (const l of lines) {
    const its = l.items;
    // Column headings: the last line before the rows that holds both "d" and "D" (drawings above use them too).
    if (!rowsStarted && its.some(i => i.str === 'd') && its.some(i => i.str === 'D')) {
      for (const k of ['d', 'D', 'B']) { const h = its.find(i => i.str === k); head[k] = h ? h.x : undefined; }
    }
    if (its.length < 6 || !NUM.test(its[0].str)) continue;
    let ci = its.findIndex((i, k) => k > 0 && CODE.test(i.str) && (/[A-Z/]/.test(i.str) || /^\d{4,6}$/.test(i.str) || SUFFIXES.has(its[k + 1]?.str)));
    if (ci < 0) continue;
    rowsStarted = true;
    let code = its[ci].str;
    // "HR 32208 CJ": a short letter prefix printed just before the number belongs to it.
    if (ci > 0 && PREFIX.test(its[ci - 1].str) && its[ci].x - (its[ci - 1].x + its[ci - 1].w) < 12) code = `${its[ci - 1].str} ${code}`;
    const variants = [];
    for (let k = ci + 1; k < its.length && SUFFIXES.has(its[k].str); k++) variants.push(its[k].str);
    const at = key => {
      if (head[key] === undefined) return '';
      const hit = its.slice(0, ci).find(i => NUM.test(i.str) && Math.abs(i.x - head[key]) < 9);
      return hit ? hit.str : '';
    };
    const d = at('d') || lastD;
    lastD = d;
    rows.push({ code, variants, d, D: at('D'), B: at('B'), y: l.y, x: its[ci].x });
  }
  return rows;
}
