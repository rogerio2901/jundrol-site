// Footer logo in the footer colours (white artwork, no white plate).
import fs from "node:fs";
import crypto from "node:crypto";
const EDITS = [["build.mjs","// Compact client data: everything the filters and the quote list need, nothing more.\n","// Footer logo: same artwork without the white plate, purple drawn in white and the letter holes in the footer colour.\nfs.writeFileSync(path.join(OUT, 'assets', 'logo-footer.svg'), fs.readFileSync('assets/logoJundRol.svg', 'utf8')\n  .replace(/<path d=\"M 0,693 H 1442\\.0001 V 0 H 0 Z\"[^>]*><\\/path>/, '')\n  .replace(/#fefefe/gi, '#10131c')\n  .replace(/#2902b4|#9f91dc/gi, '#ffffff'));\n// Compact client data: everything the filters and the quote list need, nothing more.\n"],["build.mjs","<img src=\"/assets/logoJundRol.svg\" alt=\"Jund-Rol Rolamentos\" width=\"1442\" height=\"693\" loading=\"lazy\">","<img src=\"/assets/logo-footer.svg\" alt=\"Jund-Rol Rolamentos\" width=\"1442\" height=\"693\" loading=\"lazy\">"],["src/styles.css",".footer-logo { display: inline-block; background: #fff; padding: 10px 14px; border-radius: 10px; margin-bottom: 16px; }",".footer-logo { display: inline-block; margin-bottom: 16px; }"],["src/styles.css",".footer-logo img { width: 140px; }",".footer-logo img { width: 150px; }"]];
const out = {};
for (const [file, from, to] of EDITS) {
  const s = out[file] ?? fs.readFileSync(file, "utf8");
  if (s.split(from).length !== 2) throw new Error("anchor not unique in " + file);
  out[file] = s.replace(from, () => to);
}
for (const [file, s] of Object.entries(out)) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
