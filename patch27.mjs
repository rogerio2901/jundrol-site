// patch27 (Ghass 2026-11-18): hero photos as a carousel (one photo at a time, bigger);
// "Por que comprar da Jund-Rol" gets a photo; Programa AIP page gets themed photos.
// Home photos supplied by the user. Existing AIP photos download from Unsplash.
import fs from "node:fs";
import crypto from "node:crypto";
const sha = b => crypto.createHash("sha1").update(b).digest("hex");
const rep = (s, from, to, file) => {
  if (s.split(from).length !== 2) throw new Error("patch27 anchor not unique in " + file + ": " + from.slice(0, 70));
  return s.replace(from, () => to);
};
fs.mkdirSync("assets/home", { recursive: true });
fs.mkdirSync("assets/aip", { recursive: true });
async function get(path, id, w, h, crop = "center") {
  try {
    const r = await fetch(`https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&crop=${crop}&q=74&fm=webp`, { headers: { "user-agent": "Mozilla/5.0 (site build)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length < 5000 || b.subarray(8, 12).toString() !== "WEBP") throw new Error("not webp, " + b.length + " bytes");
    fs.writeFileSync("assets/" + path, b);
    console.log("FOTO", path, b.length, sha(b));
    return true;
  } catch (e) { console.log("FOTO-FALHOU", path, e.message); return false; }
}

let f = "build.mjs", s = fs.readFileSync(f, "utf8");

// 1. Hero: the three photos supplied by the user on 2026-11-18.
const HERO = [
  ["home/estoque-nsk.webp", "Prateleiras de estoque com caixas de rolamentos NSK"],
  ["home/tecnico-enviado.jpeg", "Técnico verificando as medidas de um rolamento"],
  ["home/embalagem-hiwin.webp", "Funcionário da Jund-Rol segurando uma caixa verde HIWIN"]
];
const slides = [];
for (const [file, alt] of HERO) {
  if (!fs.existsSync(`assets/${file}`)) throw new Error(`Missing supplied hero photo: ${file}`);
  slides.push([file, alt]);
}
if (slides.length) {
  const a = s.indexOf(`<div class="hero-art hero-trio">`);
  const b = s.indexOf(`</div>`, a) + `</div>`.length;
  if (a < 0) throw new Error("patch27: hero-trio not found");
  const imgs = slides.map(([p, alt], i) => `<img src="/assets/${p}" alt="${alt}" width="1200" height="900"${i === 0 ? ' class="is-on" fetchpriority="high"' : ' decoding="async"'}>`).join("\n      ");
  const dots = slides.length > 1 ? `\n      <div class="hc-dots" aria-hidden="true">${slides.map((_, i) => `<span${i === 0 ? ' class="is-on"' : ""}></span>`).join("")}</div>` : "";
  const JS = `<script>(function(){var c=document.querySelector('[data-hc]');if(!c)return;var im=c.querySelectorAll('img'),d=c.querySelectorAll('.hc-dots span'),i=0,t,m=matchMedia('(prefers-reduced-motion: reduce)');if(im.length<2)return;function show(n){im[i].classList.remove('is-on');if(d[i])d[i].classList.remove('is-on');i=(n+im.length)%im.length;im[i].classList.add('is-on');if(d[i])d[i].classList.add('is-on')}function stop(){clearInterval(t)}function play(){stop();if(!m.matches&&!document.hidden)t=setInterval(function(){show(i+1)},5000)}c.addEventListener('mouseenter',stop);c.addEventListener('mouseleave',play);document.addEventListener('visibilitychange',play);if(m.addEventListener)m.addEventListener('change',play);play()})();</script>`;
  s = s.slice(0, a) + `<div class="hero-art hero-carousel" data-hc>
      ${imgs}${dots}
    </div>
    ${JS}` + s.slice(b);
  s = rep(s, `<link rel="preload" href="/assets/home/estoque.webp" as="image">`, `<link rel="preload" href="/assets/${slides[0][0]}" as="image">`, f);
}

// 2. "Por que comprar da Jund-Rol": photo beside the 4 items.
if (!fs.existsSync("assets/home/porque-comprar-enviada-163148.jpeg")) throw new Error("Missing supplied why-buy photo");
{
  s = rep(s, `    <ul class="why-buy-grid">`, `    <div class="why-buy-wrap">
    <img class="why-buy-img" src="/assets/home/porque-comprar-enviada-163148.jpeg" alt="Detalhe de rolamento com anel azul" width="1122" height="1402" loading="lazy" decoding="async">
    <ul class="why-buy-grid">`, f);
  const w = s.indexOf(`<ul class="why-buy-grid">`);
  const e = s.indexOf(`</ul>`, w) + `</ul>`.length;
  s = s.slice(0, e) + `\n    </div>` + s.slice(e);
}

// 3. Programa AIP: a row of 3 photos under the intro + a photo beside "Melhoria contínua".
const AIP = [
  ["aip/avaliacao.webp", "photo-1748256086767-8974ee677f77", "Avaliação das máquinas na fábrica"],
  ["aip/manutencao.webp", "photo-1610259998914-d1b9afe0dc55", "Manutenção de um motor na oficina"],
  ["aip/treinamento.webp", "photo-1581092160607-ee22621dd758", "Treinamento da equipe junto às máquinas"]
];
const row = [];
for (const [p, id, cap] of AIP) if (await get(p, id, 800, 600, "faces,center")) row.push([p, cap]);
if (row.length) {
  s = rep(s, `<section class="section wrap" aria-labelledby="aip-como">`, `<section class="wrap aip-fotos" aria-label="Fotos do Programa AIP">
  ${row.map(([p, cap]) => `<figure><img src="/assets/${p}" alt="${cap}" width="800" height="600" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`).join("\n  ")}
</section>
<section class="section wrap" aria-labelledby="aip-como">`, f);
}
if (await get("aip/melhoria.webp", "photo-1581091212911-f4efc3f71c48", 800, 600)) {
  s = rep(s, `  <h2 id="aip-melhoria">Melhoria contínua</h2>
  <p class="aip-lead">Cada etapa é medida. O que funciona numa máquina vira padrão para as outras.</p>`,
  `  <div class="aip-melhoria-wrap">
  <div>
  <h2 id="aip-melhoria">Melhoria contínua</h2>
  <p class="aip-lead">Cada etapa é medida. O que funciona numa máquina vira padrão para as outras.</p>`, f);
  const m = s.indexOf(`<ul class="check-list aip-ganhos">`);
  const e = s.indexOf(`</ul>`, m) + `</ul>`.length;
  s = s.slice(0, e) + `
  </div>
  <img class="aip-melhoria-img" src="/assets/aip/melhoria.webp" alt="Equipe analisando resultados na fábrica" width="800" height="600" loading="lazy" decoding="async">
  </div>` + s.slice(e);
}

fs.writeFileSync(f, s);
console.log("PATCHED", f, sha(s));

const CSS = `/* patch27: hero carousel, photo in "Por que comprar", AIP photos. */
@media (min-width: 901px) { .hero-inner { grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 48px; } }
.hero-art.hero-carousel { display: block; overflow: hidden; }
.hero-carousel img { opacity: 0; transition: opacity .8s ease; }
.hero-carousel img.is-on { opacity: 1; }
.hc-dots { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; gap: 8px; z-index: 2; }
.hc-dots span { display: block; width: 10px; height: 10px; border-radius: 5px; background: rgba(255, 255, 255, .55); transition: width .3s, background .3s; }
.hc-dots span.is-on { width: 28px; background: #fff; }
@media (prefers-reduced-motion: reduce) { .hero-carousel img, .hc-dots span { transition: none; } }
.why-buy-wrap { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 24px; align-items: stretch; }
.why-buy-img { width: 100%; height: 100%; min-height: 280px; object-fit: cover; border-radius: 16px; display: block; }
.why-buy-wrap .why-buy-grid { align-content: center; }
.aip-fotos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 8px; }
.aip-fotos figure { margin: 0; }
.aip-fotos img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px; display: block; }
.aip-fotos figcaption { margin-top: 8px; color: var(--ink-2); font-size: .92rem; }
.aip-melhoria-wrap { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 40px; align-items: center; }
.aip-melhoria-wrap .aip-ganhos { grid-template-columns: 1fr; }
.aip-melhoria-img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 16px; display: block; }
@media (max-width: 900px) { .why-buy-wrap, .aip-melhoria-wrap { grid-template-columns: 1fr; } .why-buy-img { aspect-ratio: 16 / 9; height: auto; min-height: 0; } }
@media (max-width: 600px) { .aip-fotos { grid-template-columns: 1fr 1fr; } .aip-fotos figure:first-child { grid-column: 1 / -1; } }
`;
f = "src/styles.css";
let c = fs.readFileSync(f, "utf8");
if (!c.includes("patch27:")) c += "\n" + CSS;
fs.writeFileSync(f, c);
console.log("PATCHED", f, sha(c));
