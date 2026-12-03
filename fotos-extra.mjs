// fotos-extra (round 8): base = round-7 script (gzipped inside fotos-extra-r7.txt) + new sources from fotos-extra-r8.txt, written to fotos-extra-real.mjs and run.
import fs from "node:fs";
import zlib from "node:zlib";
const b64 = fs.readFileSync("fotos-extra-r7.txt", "utf8").match(/Buffer\.from\("([^"]+)"/)[1];
let src = zlib.gunzipSync(Buffer.from(b64, "base64")).toString("utf8");
const fim = src.indexOf("\n};\nconst AUTOMACAO");
if (fim < 0) throw new Error("fotos-extra: fim de PRODUTOS não encontrado");
src = src.slice(0, fim) + "\n" + (fs.readFileSync("fotos-extra-r8.txt", "utf8") + fs.readFileSync("fotos-extra-r9.txt", "utf8")).replace(/\s+$/, "") + src.slice(fim);
const fimA = src.indexOf("\n};\nconst UA");
if (fimA < 0) throw new Error("fotos-extra: fim de AUTOMACAO não encontrado");
src = src.slice(0, fimA) + ",\n" + fs.readFileSync("fotos-extra-auto.txt", "utf8").replace(/\s+$/, "") + src.slice(fimA);
fs.writeFileSync("fotos-extra-real.mjs", src);
await import("./fotos-extra-real.mjs");
