// Real photos only: no drawings anywhere. A product without a photo shows the "Foto em breve" box
// (logged as SEMFOTO so the missing ones can be listed after each build).
import fs from "node:fs";
import crypto from "node:crypto";
let b = fs.readFileSync("build.mjs", "utf8");
const EDITS = [
  ["function desenhoUnico(dono, svg) {\n", "function desenhoUnico(dono, svg) {\n  console.log('SEMFOTO', dono); return NOIMG;\n"],
  ["    : `<svg class=\"ma-svg\" viewBox=\"0 0 240 240\" role=\"img\" aria-label=\"${esc(alt)}\">${AUTO_ART[cat]}</svg>`;",
   "    : (console.log('SEMFOTO', cat, alt), NOIMG);"]
];
for (const [from, to] of EDITS) {
  if (b.split(from).length !== 2) throw new Error("patch23 anchor: " + from.slice(0, 70));
  b = b.replace(from, () => to);
}
fs.writeFileSync("build.mjs", b);
console.log("PATCHED build.mjs", crypto.createHash("sha1").update(b).digest("hex"));
