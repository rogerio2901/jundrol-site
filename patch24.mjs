// patch24: tidy product-line tiles on the home page (equal heights, no arrows, 3-column icon grid on phones).
import fs from "node:fs";
import crypto from "node:crypto";
const CSS = "/* patch24: tidy product-line tiles (equal heights, no wrapping mess on phones). */\n.lcard-grid { grid-auto-rows: 1fr; }\n.lcard { min-height: 80px; gap: 14px; padding: 14px 16px; }\n.lcard > .icon { display: none; }\n.lcard-art { width: 48px; height: 48px; }\n.lcard .line-icon { width: 30px; height: 30px; }\n.lcard-name { font-size: 1rem; line-height: 1.25; }\n@media (max-width: 760px) {\n  .lcard-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: auto; gap: 8px; }\n  .lcard, .lcard-all { flex-direction: column; align-items: center; justify-content: flex-start; text-align: center; gap: 8px; min-height: 0; padding: 14px 4px 12px; }\n  .lcard-art { width: 44px; height: 44px; }\n  .lcard .line-icon { width: 28px; height: 28px; }\n  .lcard-all .lcard-art .icon { width: 22px; height: 22px; }\n  .lcard-name { flex: none; min-height: 2.5em; font-size: .8rem; line-height: 1.25; }\n}\n";
const f = "src/styles.css";
let s = fs.readFileSync(f, "utf8");
if (!s.includes("patch24:")) s += "\n" + CSS;
fs.writeFileSync(f, s);
console.log("PATCHED", f, crypto.createHash("sha1").update(s).digest("hex"));
