// Each product shows its own photo when assets/produtos/<id>.(webp|jpg|png) exists (downloaded by produtos-fotos.mjs);
// otherwise it keeps the illustrative image of its line.
import fs from "node:fs";
import crypto from "node:crypto";
let b = fs.readFileSync("build.mjs", "utf8");
const EDITS = [
  ["  return { ...p, family: familyOf.get(p.id) || (spec && spec[1] !== 'Sob consulta' ? spec[1] : 'Outras famílias') };",
   "  const foto = ['webp', 'jpg', 'png'].map(x => `produtos/${p.id}.${x}`).find(f => fs.existsSync(path.join('assets', f)));\n  return { ...p, ...(foto ? { image: foto, photo: true } : {}), family: familyOf.get(p.id) || (spec && spec[1] !== 'Sob consulta' ? spec[1] : 'Outras famílias') };"],
  ["  return `<img src=\"/assets/${esc(p.image)}\" alt=\"Imagem ilustrativa da linha ${esc(c ? c.name : '')}\" loading=\"${loading}\" decoding=\"async\">`;",
   "  if (p.photo) return `<img class=\"prod-photo\" src=\"/assets/${esc(p.image)}\" alt=\"${esc(p.name)}\" loading=\"${loading}\" decoding=\"async\">`;\n  return `<img src=\"/assets/${esc(p.image)}\" alt=\"Imagem ilustrativa da linha ${esc(c ? c.name : '')}\" loading=\"${loading}\" decoding=\"async\">`;"]
];
for (const [from, to] of EDITS) {
  if (b.split(from).length !== 2) throw new Error("patch19 anchor: " + from.slice(0, 60));
  b = b.replace(from, () => to);
}
let c = fs.readFileSync("src/styles.css", "utf8");
c += "\n/* ---------- Product photos ---------- */\n.product-media:has(.prod-photo), .detail-image:has(.prod-photo) { background: #fff; }\n.product-media img.prod-photo, .detail-image img.prod-photo { object-fit: contain; padding: 6%; box-sizing: border-box; }\n";
for (const [file, s] of [["build.mjs", b], ["src/styles.css", c]]) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
