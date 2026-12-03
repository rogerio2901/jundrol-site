// Home: the automation section header becomes a big "Automação industrial" title with the HIWIN photo and text beside it (cards and buttons unchanged);
// "Não sabe o código da peça?" banner uses the new store photo; hero card shows the store front.
import fs from "node:fs";
import crypto from "node:crypto";

// New header of the automation section: big title, HIWIN photo and text beside it.
const FEATURE = `<h2 id="auto-titulo" class="auto-title">Automação industrial</h2>
    <div class="auto-feature">
      <figure class="auto-photo"><img src="/assets/automacao/kit-hiwin.avif" alt="Servomotores, driver e robô SCARA HIWIN" width="840" height="560" loading="lazy" decoding="async"></figure>
      <div class="auto-copy">
        <p class="auto-lead">Servomotores, drivers e robôs SCARA HIWIN, além de guias lineares, patins e fusos de esferas para máquinas e linhas de produção.</p>
        <p>A equipe ajuda a escolher o modelo pela carga, pelo curso e pela aplicação.</p>
      </div>
    </div>
    `;

const NEW_CSS = `/* ---------- Automation feature (big title + HIWIN photo) ---------- */
.auto-title { font-size: clamp(2.3rem, 1.4rem + 3.6vw, 4.2rem); line-height: 1; text-transform: uppercase; letter-spacing: -.01em; margin: 0 0 32px; }
.auto-feature { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 40px; align-items: center; margin-bottom: 40px; }
.auto-photo { margin: 0; padding: 16px; border-radius: var(--radius-lg); background: #fff; border: 1px solid var(--line); }
.auto-photo img { display: block; width: 100%; height: auto; }
.auto-copy p { color: var(--ink-2); font-size: 1.08rem; margin: 0 0 12px; }
.auto-copy .auto-lead { color: var(--ink); font-size: 1.25rem; line-height: 1.45; }
@media (max-width: 900px) {
  .auto-feature { grid-template-columns: 1fr; gap: 24px; margin-bottom: 28px; }
  .auto-title { margin-bottom: 20px; }
}
@media (max-width: 600px) {
  .auto-photo { padding: 8px; }
  .auto-copy .auto-lead { font-size: 1.12rem; }
}

`;

function between(s, start, end, repl, file) {
  const a = s.indexOf(start), b = s.indexOf(end);
  if (a < 0 || b < a || s.indexOf(start, a + 1) >= 0 || s.indexOf(end, b + 1) >= 0) throw new Error("anchors not unique in " + file + ": " + start.slice(0, 40));
  return s.slice(0, a) + repl + s.slice(b);
}
let b = fs.readFileSync("build.mjs", "utf8");
// Replace only the section header (eyebrow, title, subtitle, HIWIN logo box); the cards and buttons below stay.
b = between(b, '<div class="auto-head">', '<ul class="auto-grid">', FEATURE, "build.mjs");
const img = '<img class="photo-banner-img" src="/assets/empresa-interior.webp" alt="" width="1200" height="744"';
if (b.split(img).length !== 2) throw new Error("banner img anchor");
b = b.replace(img, () => '<img class="photo-banner-img" src="/assets/loja-atendimento.avif" alt="" width="640" height="480"');
// Hero card: photo of the store front instead of the bearing (the 1988 badge stays).
for (const [from, to] of [
  ['<link rel="preload" href="/assets/hero-bearing-poster.webp" as="image">', '<link rel="preload" href="/assets/fachada-jundrol.avif" as="image">'],
  ['<img src="/assets/hero-bearing-poster.webp" alt="Rolamento industrial" width="1600" height="900" fetchpriority="high">', '<img src="/assets/fachada-jundrol.avif" alt="Fachada da loja Jund-Rol Rolamentos em Jundiaí" width="720" height="547" fetchpriority="high">']
]) {
  if (b.split(from).length !== 2) throw new Error("hero anchor: " + from.slice(0, 50));
  b = b.replace(from, () => to);
}
let c = fs.readFileSync("src/styles.css", "utf8");
const qmark = "/* ---------- Quote without list ---------- */";
if (c.split(qmark).length !== 2) throw new Error("css anchor");
c = c.replace(qmark, () => NEW_CSS + qmark);
for (const [file, s] of [["build.mjs", b], ["src/styles.css", c]]) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
