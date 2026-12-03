// Adds the coloured backdrop behind the product-line images.
import fs from "node:fs";
import crypto from "node:crypto";
const file = "src/styles.css";
let s = fs.readFileSync(file, "utf8");
const i = s.indexOf(".line-media {"), j = s.indexOf(".line-card { position: relative; }");
if (i < 0 || j < 0) throw new Error("anchor missing");
s = s.slice(0, i) + ".line-media { position: relative; isolation: isolate; display: block; aspect-ratio: 4 / 3; padding: 16px 16px 0; overflow: hidden; background:\n  radial-gradient(circle at 85% 15%, rgba(140, 120, 255, .55), transparent 55%),\n  linear-gradient(150deg, var(--brand) 0%, var(--brand-deep) 100%); }\n.line-media::before { content: \"\"; position: absolute; z-index: -1; width: 70%; aspect-ratio: 1; right: -22%; top: -30%; border-radius: 50%; border: 14px solid rgba(255, 255, 255, .1); transition: transform .5s ease; }\n.line-media img { width: 100%; height: 100%; object-fit: cover; border-radius: 12px 12px 0 0; box-shadow: 0 -4px 24px rgba(10, 0, 50, .35); transition: transform .4s; }\n.line-card:hover .line-media img { transform: translateY(-4px) scale(1.02); }\n.line-card:hover .line-media::before { transform: rotate(40deg) scale(1.08); }\n" + s.slice(j);
fs.writeFileSync(file, s);
console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
