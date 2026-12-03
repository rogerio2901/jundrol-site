// Automation products can have their own photo in assets/automacao/produtos/<cat>--<slug>.(png|jpg|webp)
// (downloaded by fotos-extra.mjs); it takes priority over the shared photo or the drawing.
import fs from "node:fs";
import crypto from "node:crypto";
let b = fs.readFileSync("build.mjs", "utf8");
const EDITS = [
  ["const autoProdImg = (p, eager = false) =>", "const autoProdImg0 = (p, eager = false) =>"],
  ["const prodCard = p => ",
   "const autoFotoProd = p => ['png', 'jpg', 'webp'].map(x => `automacao/produtos/${p.cat}--${p.slug}.${x}`).find(f => fs.existsSync(path.join('assets', f)));\nconst autoProdImg = (p, eager = false) => { const f = autoFotoProd(p); return f ? `<img src=\"/assets/${f}\" alt=\"${esc(p.name)}\" width=\"800\" height=\"800\" loading=\"${eager ? 'eager' : 'lazy'}\" decoding=\"async\">` : autoProdImg0(p, eager); };\nconst prodCard = p => "]
];
for (const [from, to] of EDITS) {
  if (b.split(from).length !== 2) throw new Error("patch22 anchor: " + from.slice(0, 70));
  b = b.replace(from, () => to);
}
fs.writeFileSync("build.mjs", b);
console.log("PATCHED build.mjs", crypto.createHash("sha1").update(b).digest("hex"));
