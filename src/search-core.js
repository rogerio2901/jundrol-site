// Text normalisation shared by the catalogue indexer (build) and the PDF search in the browser.
export const fold = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const words = s => fold(s).match(/[a-z0-9]+/g) || [];

// Index terms for a page: every word of two or more characters, plus codes written with a space or a dash
// ("NAS 5010", "6205-2RS") also joined ("nas5010", "62052rs") so either spelling finds them.
export function tokens(text) {
  const w = words(text);
  const out = [];
  for (let i = 0; i < w.length; i++) {
    if (w[i].length >= 2) out.push(w[i]);
    const next = w[i + 1];
    if (next && /\d/.test(w[i] + next) && w[i].length + next.length <= 16) out.push(w[i] + next);
  }
  return out;
}

// Query terms: the words of the query (prefix match), ignoring single letters unless they are digits.
export const queryTerms = q => [...new Set(words(q).filter(t => t.length >= 2 || /\d/.test(t)))].slice(0, 6);

// Shard file that holds the postings of a term.
export const shardKey = t => t.slice(0, 2);

// Map each character of the folded text back to its position in the original text, for snippets.
export function foldWithMap(text) {
  let folded = '';
  const map = [];
  for (let i = 0; i < text.length; i++) {
    const f = fold(text[i]);
    for (let k = 0; k < f.length; k++) { folded += f[k]; map.push(i); }
  }
  return { folded, map };
}

// Normalised key for a bearing number or code: letters and digits only ("6205 ZZ" -> "6205zz", "60/22" -> "6022").
export const codeKey = s => fold(s).replace(/[^a-z0-9]/g, '');

// Portuguese search words for catalogues written in English. Longer phrases first; the query keeps
// working in English too. Only standard technical equivalents, nothing about availability.
const PT_EN = [
  [/\brolamentos? (rigidos?|fixos?) de (uma carreira de |duas carreiras de )?esferas\b/g, 'deep groove ball bearing'],
  [/\b(rigidos?|fixos?) de esferas\b/g, 'deep groove ball'],
  [/\b(rolamentos? )?(de )?esferas de contato angular\b|\bcontato angular\b/g, 'angular contact ball'],
  [/\bquatro pontos de contato\b/g, 'four-point contact'],
  [/\bautocompensadores? de esferas\b/g, 'self-aligning ball'],
  [/\bautocompensadores? de rolos\b|\brolos esfericos\b/g, 'spherical roller'],
  [/\baxia(l|is) de esferas\b/g, 'thrust ball'],
  [/\baxia(l|is) de rolos cilindricos\b/g, 'thrust cylindrical roller'],
  [/\baxia(l|is) de rolos conicos\b/g, 'thrust tapered roller'],
  [/\baxia(l|is) autocompensadores? de rolos\b/g, 'thrust spherical roller'],
  [/\brolos cilindricos\b/g, 'cylindrical roller'],
  [/\brolos conicos\b/g, 'tapered roller'],
  [/\buma carreira\b/g, 'single row'],
  [/\b(duas|dupla) carreiras?\b/g, 'double row'],
  [/\bmanca(l|is) bipartidos?\b/g, 'plummer block'],
  [/\bmanca(l|is)\b/g, 'bearing unit'],
  [/\bbuchas? de fixacao\b/g, 'adapter sleeve'],
  [/\bbuchas? de desmontagem\b/g, 'withdrawal sleeve'],
  [/\bporcas? de fixacao\b|\bporcas?\b/g, 'locknut'],
  [/\barruelas? de trava\b|\barruelas?\b/g, 'lockwasher'],
  [/\banel de retencao\b|\banel elastico\b/g, 'snap ring'],
  [/\branhura\b/g, 'groove'],
  [/\bblindados?\b|\bblindagem\b/g, 'shielded'],
  [/\bvedados?\b|\bvedacao\b|\bvedacoes\b/g, 'sealed'],
  [/\bagulhas?\b/g, 'needle'],
  [/\bminiaturas?\b/g, 'miniature'],
  [/\bgaiolas?\b/g, 'cage'],
  [/\bfolgas? internas?\b|\bfolgas?\b/g, 'clearance'],
  [/\bpre-?cargas?\b/g, 'preload'],
  [/\blubrificacao\b|\blubrificantes?\b/g, 'lubrication'],
  [/\bgraxas?\b/g, 'grease'],
  [/\boleos?\b/g, 'oil'],
  [/\btolerancias?\b/g, 'tolerance'],
  [/\bajustes?\b/g, 'fit'],
  [/\bdesmontagem\b/g, 'dismounting'],
  [/\bmontagem\b/g, 'mounting'],
  [/\bdanos?\b|\bfalhas?\b|\bavarias?\b/g, 'damage'],
  [/\bvida util\b/g, 'life'],
  [/\bcargas?\b/g, 'load'],
  [/\b(velocidade|rotacao) limite\b/g, 'limiting speed'],
  [/\bvelocidades?\b|\brotacao\b/g, 'speed'],
  [/\beixos?\b/g, 'shaft'],
  [/\bcaixas?\b|\balojamentos?\b/g, 'housing'],
  [/\bfuro\b/g, 'bore'],
  [/\bdiametro externo\b/g, 'outside diameter'],
  [/\blargura\b/g, 'width'],
  [/\bmassa\b|\bpeso\b/g, 'mass'],
  [/\besferas?\b/g, 'ball'],
  [/\brolos?\b/g, 'roller'],
  [/\brolamentos?\b/g, 'bearing']
];
const PT_STOP = /\b(de|da|do|das|dos|e|para|com|em|a|o|as|os|um|uma|no|na|nos|nas|tipo)\b/g;

// Returns the English form of a Portuguese query, or '' when nothing was translated.
export function translateQuery(q) {
  let f = ` ${fold(q)} `;
  let changed = false;
  for (const [re, en] of PT_EN) f = f.replace(re, () => { changed = true; return ` ${en} `; });
  if (!changed) return '';
  return f.replace(PT_STOP, ' ').replace(/\s+/g, ' ').trim();
}

// Portuguese names for the section titles of English catalogues, shown next to the original title.
const TYPE_PT = [
  [/SINGLE-ROW DEEP GROOVE BALL/, 'Rolamentos rígidos de uma carreira de esferas'],
  [/DOUBLE-ROW DEEP GROOVE BALL/, 'Rolamentos rígidos de duas carreiras de esferas'],
  [/DEEP GROOVE BALL/, 'Rolamentos rígidos de esferas'],
  [/MINIATURE|EXTRA SMALL/, 'Rolamentos de esferas miniatura e extrapequenos'],
  [/FOUR-POINT CONTACT/, 'Rolamentos de esferas de quatro pontos de contato'],
  [/DOUBLE-ROW ANGULAR CONTACT/, 'Rolamentos de esferas de contato angular de duas carreiras'],
  [/ANGULAR CONTACT BALL/, 'Rolamentos de esferas de contato angular'],
  [/SELF-ALIGNING BALL/, 'Rolamentos autocompensadores de esferas'],
  [/THRUST CYLINDRICAL ROLLER/, 'Rolamentos axiais de rolos cilíndricos'],
  [/DOUBLE-ROW CYLINDRICAL ROLLER/, 'Rolamentos de rolos cilíndricos de duas carreiras'],
  [/CYLINDRICAL ROLLER/, 'Rolamentos de rolos cilíndricos'],
  [/THRUST TAP[AE]RED ROLLER/, 'Rolamentos axiais de rolos cônicos'],
  [/(DOUBLE|FOUR)-ROW TAPERED ROLLER/, 'Rolamentos de rolos cônicos de múltiplas carreiras'],
  [/TAPERED ROLLER/, 'Rolamentos de rolos cônicos'],
  [/THRUST SPHERICAL ROLLER/, 'Rolamentos axiais autocompensadores de rolos'],
  [/SPHERICAL ROLLER/, 'Rolamentos autocompensadores de rolos'],
  [/THRUST BALL/, 'Rolamentos axiais de esferas'],
  [/NEEDLE ROLLER/, 'Rolamentos de agulhas'],
  [/PLUMMER BLOCK/, 'Mancais bipartidos (plummer block)'],
  [/BALL BEARING UNIT/, 'Mancais com rolamento de esferas'],
  [/ADAPTER/, 'Buchas de fixação'],
  [/WITHDRAWAL SLEEVE/, 'Buchas de desmontagem'],
  [/LOCKNUT|LOCK NUT|^NUTS /, 'Porcas para rolamentos'],
  [/LOCK-?WASHER|LOCK WASHER/, 'Arruelas de trava'],
  [/^ACCESSORIES/, 'Acessórios para rolamentos']
];
export const typePt = heading => (TYPE_PT.find(([re]) => re.test(heading || '')) || [])[1] || '';

// Meaning of the seal and shield columns, as labelled in the table heading of the catalogue.
export const SUFFIX_INFO = {
  ZZ: ['Shielded Type', 'blindado dos dois lados'],
  VV: ['Non-Contact Sealed Type', 'vedado sem contato dos dois lados'],
  DD: ['Contact Sealed Type', 'vedado com contato dos dois lados'],
  DDU: ['Contact Sealed Type', 'vedado com contato dos dois lados'],
  N: ['With Snap Ring Groove', 'com ranhura para anel de retenção'],
  NR: ['With Snap Ring', 'com anel de retenção']
};
