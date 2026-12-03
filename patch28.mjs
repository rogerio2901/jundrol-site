// Empresa: exact supplied copy, two new content blocks, preserving Como atendemos.
import fs from 'node:fs';

const history = JSON.parse(fs.readFileSync('content/historia.json', 'utf8'));
const differential = JSON.parse(fs.readFileSync('content/diferencial.json', 'utf8'));
if (history.length !== 8 || differential.length !== 24) throw new Error('Incomplete supplied company copy');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraph = (text, cls = '') => `<p${cls ? ` class="${cls}"` : ''}>${escape(text)}</p>`;
const [intro, ...story] = history;
const brands = [
  {title: differential[3], text: differential[4], image: 'nsk.png', name: 'NSK'},
  {title: differential[5], text: differential[6], image: 'hiwin.png', name: 'HIWIN'},
  {title: differential[7], text: differential[8], image: 'rocol.png', name: 'ROCOL'}
];
const html = `<section class="section wrap company-story" aria-labelledby="nossa-historia">
  <div class="company-story-copy">
    <p class="eyebrow">A JUND-ROL</p>
    <h1 id="nossa-historia">Nossa História</h1>
    ${paragraph(intro, 'company-lead')}
    ${story.map((text, index) => paragraph(text, index === story.length - 1 ? 'company-signature' : '')).join('\n    ')}
  </div>
  <figure class="company-story-photo">
    <img src="/assets/empresa-fachada.avif" alt="Fachada da Jund-Rol em Jundiaí" width="1200" height="869" decoding="async">
    <figcaption>Jundiaí, São Paulo</figcaption>
  </figure>
</section>
<section class="section band-soft company-differential" aria-labelledby="nosso-diferencial">
  <div class="wrap">
    <header class="company-section-head">
      <p class="eyebrow">Qualidade em cada solução</p>
      <h2 id="nosso-diferencial">Nosso Diferencial</h2>
    </header>
    <div class="company-brands-intro">
      <h3>${escape(differential[0])}</h3>
      ${paragraph(differential[1], 'company-subtitle')}
      ${paragraph(differential[2])}
    </div>
    <ul class="company-brand-cards">
      ${brands.map(brand => `<li><img src="/assets/marcas/${brand.image}" alt="${brand.name}" width="220" height="80" loading="lazy" decoding="async"><h4>${escape(brand.title)}</h4>${paragraph(brand.text)}</li>`).join('\n      ')}
    </ul>
    <div class="company-expertise-grid">
      <article>
        <span class="company-detail-icon" aria-hidden="true">${'${icon(\'search\')}'}</span>
        <h3>${escape(differential[9])}</h3>
        ${paragraph(differential[10], 'company-subtitle')}
        ${differential.slice(11,14).map(text => paragraph(text)).join('\n        ')}
      </article>
      <article>
        <span class="company-detail-icon" aria-hidden="true">${'${icon(\'users\')}'}</span>
        <h3>${escape(differential[14])}</h3>
        ${paragraph(differential[15], 'company-subtitle')}
        ${differential.slice(16,19).map(text => paragraph(text)).join('\n        ')}
      </article>
    </div>
    <div class="company-invitation">
      <div>
        <h3>${escape(differential[19])}</h3>
        ${paragraph(differential[20], 'company-subtitle')}
        ${differential.slice(21).map(text => paragraph(text)).join('\n        ')}
      </div>
      <a class="btn btn-primary btn-lg" href="/orcamento/">Solicitar orçamento ${'${icon(\'arrow\')}'}</a>
    </div>
  </div>
</section>
`;

let source = fs.readFileSync('build.mjs', 'utf8');
const start = source.indexOf('/* ---------- Company ---------- */');
const end = source.indexOf('/* ---------- Programa AIP (patch26) ---------- */', start);
if (start < 0 || end < 0) throw new Error('Company section anchors missing');
let company = source.slice(start, end);
const bodyStart = company.indexOf('<section class="page-head wrap">');
const howStart = company.indexOf('<section class="section band-soft">');
if (bodyStart < 0 || howStart <= bodyStart || !company.slice(howStart).includes('<h2>Como atendemos</h2>')) {
  throw new Error('Cannot preserve Como atendemos');
}
const how = company.slice(howStart);
company = company.slice(0, bodyStart) + html + how;
source = source.slice(0, start) + company + source.slice(end);
fs.writeFileSync('build.mjs', source);

const css = `
/* Company copy supplied on 2026-11-18. */
.company-story { display:grid; grid-template-columns:minmax(0,1.35fr) minmax(0,.85fr); gap:64px; align-items:start; padding-top:32px; }
.company-story h1 { font-size:clamp(2.2rem,1.6rem + 2.4vw,3.8rem); margin:0 0 20px; }
.company-story-copy > p { line-height:1.75; }
.company-lead { font-size:1.25rem; font-weight:600; color:var(--brand); }
.company-signature { margin-top:28px; padding-top:22px; border-top:1px solid var(--line); font-weight:700; color:var(--ink); }
.company-story-photo { margin:0; position:sticky; top:110px; }
.company-story-photo img { width:100%; height:auto; aspect-ratio:4/5; object-fit:cover; border-radius:var(--radius-lg); display:block; }
.company-story-photo figcaption { margin-top:12px; color:var(--muted); font-size:.9rem; }
.company-section-head { margin-bottom:36px; }
.company-section-head h2 { margin:0; font-size:clamp(1.9rem,1.4rem + 1.6vw,2.8rem); }
.company-brands-intro { max-width:850px; }
.company-brands-intro h3 { font-size:1.5rem; margin-bottom:8px; }
.company-subtitle { font-weight:600; color:var(--ink); }
.company-brand-cards { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); list-style:none; padding:0; gap:22px; margin:30px 0 40px; }
.company-brand-cards li { background:#fff; padding:28px; border:1px solid var(--line); border-radius:var(--radius-lg); }
.company-brand-cards img { height:52px; max-width:180px; width:100%; object-fit:contain; object-position:left center; margin-bottom:25px; }
.company-brand-cards h4 { font-size:1.12rem; margin:0 0 12px; line-height:1.45; }
.company-brand-cards p { margin-bottom:0; line-height:1.65; color:var(--ink-2); }
.company-expertise-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:30px; }
.company-expertise-grid article { padding:32px; border-radius:var(--radius-lg); border:1px solid var(--line); background:#fff; }
.company-detail-icon { display:grid; width:48px; height:48px; place-items:center; background:var(--brand-soft); color:var(--brand); border-radius:12px; margin-bottom:20px; }
.company-expertise-grid h3 { font-size:1.45rem; line-height:1.35; margin-bottom:12px; }
.company-expertise-grid p { line-height:1.7; }
.company-invitation { display:flex; justify-content:space-between; gap:40px; align-items:center; padding:36px; margin-top:32px; background:var(--brand-soft); border-radius:var(--radius-lg); }
.company-invitation h3 { font-size:1.5rem; margin-bottom:8px; }
.company-invitation p:last-child { margin-bottom:0; }
.company-invitation .btn { flex-shrink:0; }
@media(max-width:900px) { .company-story { grid-template-columns:1fr; gap:32px; } .company-story-photo { position:static; } .company-story-photo img { aspect-ratio:16/9; } .company-brand-cards { grid-template-columns:1fr; } .company-brand-cards li { padding:24px; } .company-expertise-grid { grid-template-columns:1fr; } .company-invitation { flex-direction:column; align-items:flex-start; gap:24px; } }
@media(max-width:600px) { .company-story { padding-top:24px; } .company-expertise-grid article,.company-invitation { padding:24px; } .company-invitation .btn { width:100%; } }
`;
fs.appendFileSync('src/styles.css', css);
console.log('PATCHED company history and differential; Como atendemos preserved');
