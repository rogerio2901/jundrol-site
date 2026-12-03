// New store photos (Nov 2026): facade and service counter replace the old pictures on /empresa/, the home hero card and the home banner.
import fs from "node:fs";
import crypto from "node:crypto";
let b = fs.readFileSync("build.mjs", "utf8");
const RULES = [
  [/src="\/assets\/empresa\.webp"([^>]*?)width="1200" height="869"/g, 'src="/assets/empresa-fachada.avif"$1width="800" height="608"', 2],
  [/src="\/assets\/empresa-interior\.webp"([^>]*?)width="1200" height="744"/g, 'src="/assets/empresa-interior.avif"$1width="800" height="600"', 1],
  [/\/assets\/fachada-jundrol\.avif/g, "/assets/empresa-fachada.avif", 2],
  [/\/assets\/loja-atendimento\.avif/g, "/assets/empresa-interior.avif", 1],
];
for (const [re, to, n] of RULES) {
  const found = (b.match(re) || []).length;
  if (found !== n) throw new Error(`patch18: expected ${n} match(es) for ${re}, got ${found}`);
  b = b.replace(re, to);
}
fs.writeFileSync("build.mjs", b);
console.log("PATCHED build.mjs", crypto.createHash("sha1").update(b).digest("hex"));
