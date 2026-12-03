// Home search uses the catalogue search, product "Orçamento" opens WhatsApp, HIWIN automation section,
// and the colour palette driven by one variable (--brand) so a new identity only changes the theme block.
import fs from "node:fs";
import crypto from "node:crypto";

const HERO_FORM_OLD = `      <form class="hero-search" action="/produtos/" role="search">
        <label for="hero-q" class="sr-only">Buscar produto por nome, código ou referência</label>
        <div class="input-icon">\${icon('search')}<input id="hero-q" name="q" type="search" maxlength="120" placeholder="Ex.: mancal, correia SPA, NAS 5010" autocomplete="off"></div>`;
const HERO_FORM_NEW = `      <form class="hero-search" action="/catalogos/" role="search" data-pdf-search data-sync-url="false" data-reveal data-status="#encontre-status" data-results="#encontre-results">
        <label for="hero-q" class="sr-only">Pesquise por peça, código ou modelo nos catálogos</label>
        <div class="input-icon">\${icon('search')}<input id="hero-q" name="q" type="search" maxlength="80" placeholder="Código ou peça. Ex.: 6205 ZZ" autocomplete="off"></div>`;

const AUTO_DEFS = `// Industrial automation (HIWIN). To use a real photo, add assets/automacao/<id>.webp (or .jpg/.png);
// it replaces the line drawing on the next build.
const AUTO_ICONS = {
  'guias-lineares': '<path d="M2.5 17h19M2.5 20h19"/><rect x="7" y="9.5" width="10" height="7.5" rx="1.2"/><path class="acc" d="M9.5 13.25h5"/>',
  'fusos-de-esferas': '<path d="M2.5 12h19"/><path d="M4.5 9.5 6 14.5M7.5 9.5 9 14.5M15.5 9.5l1.5 5M18.5 9.5l1.5 5"/><rect x="10" y="7" width="4.5" height="10" rx="1"/><path class="acc" d="M12.25 4.5V7"/>',
  'patins-e-trilhos': '<path d="M3.5 17.5v-8a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v8h-5v-4.5h-7v4.5Z"/><path class="acc" d="M9.5 20.5V15h5v5.5"/>',
  'servomotores': '<rect x="3" y="7" width="12" height="10" rx="1.5"/><path d="M15 8.5h2.5v7H15M6.5 10v4M9.5 10v4"/><path class="acc" d="M17.5 12h4"/>',
  'robos-industriais': '<path d="M4.5 20.5h9M7 20.5v-3h4v3M9 17.5 7.5 11 15 6.5"/><circle cx="7.5" cy="11" r="1.6"/><circle cx="15" cy="6.5" r="1.6"/><path class="acc" d="M16.4 7.6 19 10.2M19 10.2l1.6-1.6M19 10.2l-.6 2"/>'
};
const AUTO_ITEMS = [
  ['guias-lineares', 'Guias lineares'],
  ['fusos-de-esferas', 'Fusos de esferas'],
  ['patins-e-trilhos', 'Patins e trilhos'],
  ['servomotores', 'Servomotores'],
  ['robos-industriais', 'Robôs industriais']
];
const autoPhoto = id => ['webp', 'jpg', 'png'].map(x => \`automacao/\${id}.\${x}\`).find(f => fs.existsSync(path.join('assets', f)));
const autoCard = ([id, name]) => {
  const photo = autoPhoto(id);
  const art = photo
    ? \`<img src="/assets/\${photo}" alt="\${esc(name)} HIWIN" loading="lazy" decoding="async">\`
    : \`<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\${AUTO_ICONS[id]}</svg>\`;
  return \`<li><a class="auto-card" href="\${waLink(\`Olá, equipe Jund-Rol! Gostaria de informações e orçamento de \${name.toLowerCase()} HIWIN.\`)}" target="_blank" rel="noopener" data-track="whatsapp_click">
  <span class="auto-art\${photo ? ' has-photo' : ''}">\${art}</span>
  <span class="auto-name">\${esc(name)}</span>
  <span class="auto-more">\${icon('whatsapp')}Consultar</span>
</a></li>\`;
};
const autoSection = () => \`<section class="section auto" id="automacao" aria-labelledby="auto-titulo">
  <div class="wrap">
    <div class="auto-head">
      <div class="block-head">
        <p class="eyebrow">Automação industrial</p>
        <h2 id="auto-titulo">Movimento linear e automação HIWIN</h2>
        <p>Guias, fusos, servomotores e robôs para máquinas e linhas de produção.</p>
      </div>
      <a class="auto-logo" href="/marcas/hiwin/" title="Página da HIWIN"><img src="/assets/marcas/hiwin.png" alt="HIWIN" loading="lazy" decoding="async"></a>
    </div>
    <ul class="auto-grid">\${AUTO_ITEMS.map(autoCard).join('')}</ul>
    <div class="button-row auto-actions">
      \${btnWa('Olá, equipe Jund-Rol! Gostaria de informações e orçamento de automação HIWIN (guias lineares, fusos de esferas, patins e trilhos, servomotores ou robôs).', 'Informações e orçamento pelo WhatsApp')}
      <a class="btn btn-outline" href="/produtos/movimentacao-linear/">Ver movimentação linear\${icon('arrow')}</a>
    </div>
  </div>
</section>\`;
const HOURS = [`;

const EDITS = [
  // 1. Home search: same form, index and results as /catalogos/ (src/catalogos.js), shown under the hero.
  ["build.mjs", HERO_FORM_OLD, HERO_FORM_NEW],
  ["build.mjs", `  preload: '<link rel="preload" href="/assets/hero-bearing-poster.webp" as="image">\\n',`,
    `  preload: \`<link rel="preload" href="/assets/hero-bearing-poster.webp" as="image">\\n<script type="module" src="\${hashed['catalogos.js']}"></script>\\n\`,`],
  ["build.mjs", "\n\n${brandGrid()}\n", `
<section class="wrap home-find" id="encontre" aria-label="Resultados da busca nos catálogos">
  <p class="pdf-status" id="encontre-status" role="status" aria-live="polite"></p>
  <ol class="pdf-results" id="encontre-results"></ol>
</section>

\${brandGrid()}
`],
  // 2. Product cards: "Orçamento" opens the WhatsApp chat with the family name; nothing is added to the list.
  ["build.mjs", "      <button class=\"btn btn-small btn-outline\" type=\"button\" data-add=\"${p.id}\">${icon('plus')}<span>Orçamento</span><span class=\"sr-only\"> para ${esc(p.name)}</span></button>",
    "      <a class=\"btn btn-small btn-outline btn-quote-wa\" href=\"${waLink(`Olá, equipe Jund-Rol! Gostaria de um orçamento de ${p.name}${p.family && p.family !== p.name ? ` (família ${p.family})` : ''}.`)}\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_click\">${icon('plus')}<span>Orçamento</span><span class=\"sr-only\"> de ${esc(p.name)} pelo WhatsApp</span></a>"],
  // 3. Industrial automation section after the product lines.
  ["build.mjs", "const HOURS = [", AUTO_DEFS],
  ["build.mjs", "    <ul class=\"lcard-grid\">${lineCards}</ul>\n  </div>\n</section>\n\n<section class=\"section viewer3d-section\"",
    "    <ul class=\"lcard-grid\">${lineCards}</ul>\n  </div>\n</section>\n\n${autoSection()}\n\n<section class=\"section viewer3d-section\""],
  // 4. Browser bar colour read from the theme, so it follows --brand.
  ["build.mjs", "<meta name=\"theme-color\" content=\"#2902b4\">", "<meta name=\"theme-color\" content=\"${THEME_COLOR}\">"],
  ["build.mjs", "const WA = C.whatsapp;", "const WA = C.whatsapp;\nconst THEME_COLOR = (/--brand:\\s*(#[0-9a-fA-F]{3,8})/.exec(fs.readFileSync('src/styles.css', 'utf8')) || [, '#1E04AC'])[1];"],

  ["src/catalogos.js", "    status.textContent = 'Pesquisando nos catálogos…';",
    "    status.textContent = 'Pesquisando nos catálogos…';\n    if (form.hasAttribute('data-reveal')) status.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });"],

  // Theme: every brand tone is derived from --brand.
  ["src/styles.css", `:root {
  --brand: #2902b4;
  --brand-dark: #1d0285;
  --brand-deep: #140060;
  --brand-soft: #eeebfb;
  --brand-line: #d6cff5;`, `:root {
  /* ===== Tema =====
     Cor principal da marca. Para trocar a paleta, mude só --brand: os tons abaixo são calculados a partir dela. */
  --brand: #1E04AC;
  --brand-dark: color-mix(in srgb, var(--brand) 72%, #000);
  --brand-deep: color-mix(in srgb, var(--brand) 50%, #000);
  --brand-soft: color-mix(in srgb, var(--brand) 8%, #fff);
  --brand-line: color-mix(in srgb, var(--brand) 20%, #fff);
  --brand-surface: color-mix(in srgb, var(--brand) 2%, #fff);
  --on-brand: color-mix(in srgb, var(--brand) 12%, #fff);
  --on-brand-muted: color-mix(in srgb, var(--brand) 22%, #fff);
  --on-dark-link: color-mix(in srgb, var(--brand) 32%, #fff);
  /* ===== Fim do tema ===== */`],
  ["src/styles.css", "--shadow-lg: 0 12px 40px rgba(20, 0, 96, .14);", "--shadow-lg: 0 12px 40px color-mix(in srgb, var(--brand-deep) 14%, transparent);"]
];
// Hard-coded purple tints, replaced by theme variables (all occurrences).
const CSS_ALL = [
  [/rgba\(41, ?2, ?180, ?(\.\d+)\)/g, (m, a) => `color-mix(in srgb, var(--brand) ${Math.round(parseFloat(a) * 100)}%, transparent)`],
  [/#e3defc|#dcd8f5|#ddd8fb|#d9d3fb|#e6e1fd|#e6e1ff/gi, 'var(--on-brand)'],
  [/#c9c0ff|#cdc8ea/gi, 'var(--on-brand-muted)'],
  [/#b9adff|#c8bfff/gi, 'var(--on-dark-link)'],
  [/#fbfaff/gi, 'var(--brand-surface)']
];
const CSS_ADD = `
/* ---------- Home: catalogue search results under the hero ---------- */
.home-find { padding-block: 8px 28px; }
.home-find:has(.pdf-status:empty):has(.pdf-results:empty) { padding-block: 0; }
.home-find .pdf-status { margin-top: 20px; scroll-margin-top: calc(var(--header-h) + 16px); }

/* ---------- Industrial automation (HIWIN) ---------- */
.auto { background: var(--surface-2); }
.auto-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px 32px; }
.auto-head .block-head { margin-bottom: 28px; }
.auto-logo { flex: none; display: grid; place-items: center; width: 180px; height: 84px; padding: 14px 20px; border: 1px solid var(--line); border-radius: var(--radius); background: #fff; }
.auto-logo img { max-width: 100%; max-height: 52px; object-fit: contain; }
.auto-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; }
.auto-card { height: 100%; display: flex; flex-direction: column; gap: 8px; padding: 12px 12px 16px; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; color: var(--ink); text-decoration: none; transition: border-color .18s, box-shadow .18s, transform .18s; }
.auto-card:hover { border-color: var(--brand-line); box-shadow: var(--shadow); transform: translateY(-2px); }
.auto-art { display: grid; place-items: center; aspect-ratio: 4 / 3; border-radius: var(--radius); overflow: hidden; color: #fff; background-color: var(--brand); background-image: radial-gradient(rgba(255, 255, 255, .16) 1px, transparent 1.2px); background-size: 12px 12px; }
.auto-art .line-icon { width: 64px; height: 64px; }
.auto-art .line-icon .acc { stroke: #ffb4ae; }
.auto-art.has-photo { background: #fff; }
.auto-art img { width: 100%; height: 100%; object-fit: contain; }
.auto-name { font-family: var(--font-head); font-size: 1.15rem; font-weight: 700; line-height: 1.2; flex: 1; }
.auto-more { display: inline-flex; align-items: center; gap: .4em; font-weight: 700; color: var(--wa-dark); }
.auto-more .icon { width: 18px; height: 18px; }
.auto-actions { margin-top: 28px; }
@media (max-width: 1020px) { .auto-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 600px) {
  .auto-head { flex-direction: column; gap: 0; }
  .auto-head .block-head { margin-bottom: 20px; }
  .auto-logo { width: 140px; height: 64px; padding: 10px 14px; }
  .auto-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .auto-name { font-size: 1.02rem; }
  .auto-art .line-icon { width: 52px; height: 52px; }
  .auto-actions .btn { width: 100%; }
}
`;

const out = {};
for (const [file, from, to] of EDITS) {
  const s = out[file] ?? fs.readFileSync(file, "utf8");
  if (s.split(from).length !== 2) throw new Error("anchor not unique in " + file + ": " + from.slice(0, 60));
  out[file] = s.replace(from, () => to);
}
let css = out["src/styles.css"];
for (const [re, to] of CSS_ALL) css = css.replace(re, to);
out["src/styles.css"] = css.replace("@media print {", () => CSS_ADD + "@media print {");
for (const [file, s] of Object.entries(out)) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
