// Home: only the main lines get photo cards; the others become a list of links.
import fs from "node:fs";
import crypto from "node:crypto";
const EDITS = [["build.mjs","const lineCards = categories.map(c =>","const lineCards = categories.map(c =>","// Main lines get a photo card on the home; the rest are a simple list of links.\nconst MAIN_LINES = ['rolamentos', 'mancais', 'correias', 'lubrificantes'];\nconst otherLines = categories.filter(c => !MAIN_LINES.includes(c.id))\n  .map(c => `<li><a href=\"/produtos/${c.id}/\">${esc(c.name)}${icon('chevron')}</a></li>`).join('');\nconst lineCards = MAIN_LINES.map(id => categories.find(c => c.id === id)).map(c =>"],["build.mjs","    <ul class=\"line-grid\">${lineCards}</ul>\n","    <ul class=\"line-grid\">${lineCards}</ul>\n","    <ul class=\"line-grid line-grid-main\">${lineCards}</ul>\n    <h3 class=\"line-list-title\">Outras linhas</h3>\n    <ul class=\"line-list\">${otherLines}</ul>\n"],["src/styles.css",".line-card-simple:hover .line-body .icon { transform: translateX(4px); }\n",".line-card-simple:hover .line-body .icon { transform: translateX(4px); }\n",".line-card-simple:hover .line-body .icon { transform: translateX(4px); }\n.line-grid-main { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n.line-list-title { text-align: center; font-size: 1.1rem; color: var(--ink-2); margin: 40px 0 16px; }\n.line-list { list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }\n.line-list a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 18px; border: 1px solid var(--line); border-radius: 22px; background: #fff; color: var(--ink); font-weight: 600; text-decoration: none; transition: border-color .2s, color .2s, background .2s; }\n.line-list a .icon { width: 16px; height: 16px; color: var(--brand); }\n.line-list a:hover { border-color: var(--brand); color: var(--brand); background: var(--brand-soft); }\n@media (max-width: 1020px) { .line-grid-main { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n"]];
const out = {};
for (const [file, start, len, chunk] of EDITS) {
  let s = out[file] ?? fs.readFileSync(file, "utf8");
  const i = s.indexOf(start);
  if (i < 0) throw new Error("anchor missing in " + file);
  out[file] = s.slice(0, i) + chunk + s.slice(i + len.length);
}
for (const [file, s] of Object.entries(out)) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
