// Products without their own photo get a technical drawing of that exact part (src/desenhos.mjs) instead of the
// "Foto em breve" box. Automation products that share another product's photo get their own drawing too.
// The build log lists DESENHOREPETIDO if two products ever end up with the same drawing.
import fs from "node:fs";
import crypto from "node:crypto";

let b = fs.readFileSync("build.mjs", "utf8");
const EDITS = [
  ["import { ART as AUTO_ART } from './src/automacao-art.mjs';",
   "import { ART as AUTO_ART } from './src/automacao-art.mjs';\nimport { desenhoProduto, desenhoAuto } from './src/desenhos.mjs';"],
  ["  if (p.photo) return `<img class=\"prod-photo\" src=\"/assets/${esc(p.image)}\" alt=\"${esc(p.name)}\" loading=\"${loading}\" decoding=\"async\">`;\n  return NOIMG;",
   "  if (p.photo) return `<img class=\"prod-photo\" src=\"/assets/${esc(p.image)}\" alt=\"${esc(p.name)}\" loading=\"${loading}\" decoding=\"async\">`;\n  return desenhoUnico(p.id, desenhoProduto(p));"],
  ["const autoProdImg = (p, eager = false) => autoDona(p) && autoFoto(p.img) ? autoImg(p.img, p.cat, p.name, eager) : NOIMG;",
   "const autoProdImg = (p, eager = false) => autoDona(p) && autoFoto(p.img) ? autoImg(p.img, p.cat, p.name, eager)\n  : (d => d ? desenhoUnico(p.cat + '/' + p.slug, d) : autoDona(p) ? autoImg(p.img, p.cat, p.name, eager) : NOIMG)(desenhoAuto(p.cat, p.slug, p.name));"],
  ["const NOIMG = '<span class=\"noimg\">Foto em breve</span>';",
   `const NOIMG = '<span class="noimg">Foto em breve</span>';
const DESENHO_DONO = new Map();
// Returns the drawing (or the "Foto em breve" box) and logs if one drawing would serve two different products.
function desenhoUnico(dono, svg) {
  if (!svg) { console.log('SEMDESENHO', dono); return NOIMG; }
  const k = crypto.createHash('sha1').update(svg.replace(/aria-label="[^"]*"/, '')).digest('hex');
  if (DESENHO_DONO.has(k) && DESENHO_DONO.get(k) !== dono) console.log('DESENHOREPETIDO', dono, DESENHO_DONO.get(k));
  DESENHO_DONO.set(k, dono);
  return svg;
}`]
];
for (const [from, to] of EDITS) {
  if (b.split(from).length !== 2) throw new Error("patch21 anchor: " + from.slice(0, 70));
  b = b.replace(from, () => to);
}
if (!/^import crypto from 'node:crypto';/m.test(b)) throw new Error("patch21: crypto import");
let c = fs.readFileSync("src/styles.css", "utf8") + "\n" + fs.readFileSync("src/desenhos.css", "utf8");
for (const f of ["src/desenhos.mjs", "src/desenhos.css"]) console.log("SRC", f, crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex"));
for (const [file, s] of [["build.mjs", b], ["src/styles.css", c]]) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
