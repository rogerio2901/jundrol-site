// No repeated images: a product without its own photo shows a plain "Foto em breve" box instead of the shared
// line image; each automation photo belongs to one product only; and no page shows the same product photo twice.
// Repeats that are left (layout images) are logged as IMGREPETIDA so they can be checked in the build log.
import fs from "node:fs";
import crypto from "node:crypto";

let b = fs.readFileSync("build.mjs", "utf8");
const HELPERS = `/* ---------- Sem imagens repetidas ---------- */
const NOIMG = '<span class="noimg">Foto em breve</span>';
const IMG_USO = new Map();
// Product, line and automation photos: a second copy on the same page becomes the "Foto em breve" box.
function semRepetir(html, url) {
  const seen = new Set();
  return html.replace(/<img\\b[^>]*\\bsrc="([^"]+)"[^>]*>/g, (tag, src) => {
    const foto = /^\\/assets\\/(produtos\\/|automacao\\/fotos\\/|[a-z-]+\\.webp$)/.test(src) && !/marca|logo|footer|hero|empresa|catalogo-p/.test(src);
    if (foto) { if (!IMG_USO.has(src)) IMG_USO.set(src, new Set()); IMG_USO.get(src).add(url); }
    if (!seen.has(src)) { seen.add(src); return tag; }
    if (foto) return NOIMG;
    if (!/marca|logo/.test(src)) console.log('IMGREPETIDA', url, src);
    return tag;
  });
}
process.on('exit', () => {
  for (const [src, pages] of IMG_USO) if (pages.size > 1 && /produtos\\/|automacao\\/fotos\\//.test(src)) console.log('IMGVARIASPAGINAS', src, [...pages].join(' '));
});

/* ---------- Reusable sections ---------- */`;

const EDITS = [
  ["/* ---------- Reusable sections ---------- */", HELPERS],
  ["fs.writeFileSync(file, html);", "fs.writeFileSync(file, semRepetir(html, url));"],
  ["  return `<img src=\"/assets/${esc(p.image)}\" alt=\"Imagem ilustrativa da linha ${esc(c ? c.name : '')}\" loading=\"${loading}\" decoding=\"async\">`;",
   "  return NOIMG;"],
  ["<p class=\"small\">Imagem ilustrativa da linha ${esc(c.name)}. Modelo, dimensões e acabamento variam conforme a referência.</p>",
   "${p.photo ? '<p class=\"small\">Foto do fabricante. Modelo, dimensões e acabamento variam conforme a referência.</p>' : ''}"],
  // Automation: each photo key has one owner product; the others show the box.
  ["const prodCard = p => ",
   `const AUTO_DONO_FIXO = { ra605: 'robos-articulados/ra605', ra610: 'robos-articulados/ra610', fuso: 'fusos-de-esferas-hiwin/fuso-retificado', scara: 'robo-scara-serie-lu/rs405-400', rs410: 'robo-scara-serie-lu/rs410-600', 'guia-hg': 'guias-lineares-hiwin/hg', 'guia-eg': 'guias-lineares-hiwin/eg', driver: 'servomotores/driver-e1', 'bg-redutor': 'boston-gear/redutor-serie-700' };
const AUTO_DONO = new Map(Object.entries(AUTO_DONO_FIXO));
for (const [cat, list] of Object.entries(AUTO_PRODUCTS)) for (const p of list) if (!p.ref && p.img && !AUTO_DONO.has(p.img)) AUTO_DONO.set(p.img, cat + '/' + p.slug);
const autoDona = p => AUTO_DONO.get(p.img) === p.cat + '/' + p.slug;
const autoProdImg = (p, eager = false) => autoDona(p) && autoFoto(p.img) ? autoImg(p.img, p.cat, p.name, eager) : NOIMG;
const prodCard = p => `],
  ["autoImg(p.img, p.cat, p.name)", "autoProdImg(p)"],
  ["autoImg(p.img, it.slug, p.name, true)", "autoProdImg({ ...p, cat: it.slug }, true)"],
  ["const foto = autoFoto(p.img);", "const foto = autoDona({ ...p, cat: it.slug }) && autoFoto(p.img);"]
];
for (const [from, to] of EDITS) {
  if (b.split(from).length !== 2) throw new Error("patch20 anchor: " + from.slice(0, 70));
  b = b.replace(from, () => to);
}
// Catalogue photos: one product per photo (the most specific one keeps it).
let pf = fs.readFileSync("produtos-fotos.mjs", "utf8");
for (const id of ["guias-lineares", "movimentacao-linear-guia-linear", "movimentacao-linear-fusos-de-esferas-laminados-retificados", "rolamentos-agulhas", "acoplamento-fole", "acoplamentos-acoplamentos-elastico-de-lamina", "acoplamentos-acoplamentos-ktr-bowex-fle-pa"]) {
  const re = new RegExp('\\n  "' + id + '": [^\\n]*', "g");
  if ((pf.match(re) || []).length !== 1) throw new Error("patch20 foto: " + id);
  pf = pf.replace(re, "");
}
pf = pf.replace(/,(\n\};)/g, "$1");
fs.writeFileSync("produtos-fotos.mjs", pf);
console.log("PATCHED produtos-fotos.mjs", crypto.createHash("sha1").update(pf).digest("hex"));
let c = fs.readFileSync("src/styles.css", "utf8");
c += "\n/* ---------- Sem foto ---------- */\n.noimg { display: grid; place-items: center; width: 100%; height: 100%; background: var(--surface-2); color: var(--muted); font-size: .85rem; font-weight: 600; letter-spacing: .02em; text-align: center; }\n.detail-image .noimg { aspect-ratio: 4 / 3; }\n.ma-art .noimg { aspect-ratio: 1 / 1; }\n";
for (const [file, s] of [["build.mjs", b], ["src/styles.css", c]]) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
