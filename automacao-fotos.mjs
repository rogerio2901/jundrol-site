// Downloads the manufacturer product photos used on /automacao/ into assets/automacao/fotos/.
// A photo that fails to download is skipped: the page then shows the line drawing of its category.
import fs from "node:fs";
import crypto from "node:crypto";

const H = "https://hiwin.com/wp-content/uploads/2026/08/";
const FOTOS = {
  ra605: H + "robots-ra605-909-gc-800x800.png",
  ra610: H + "robots-ra610-1151-gc-800x800.png",
  scara: H + "robots-rs405-lu-800x800.png",
  rs410: H + "hiwin-rs410-800x601.png",
  servomotor: H + "ac-servo-motors-em1-800x800.png",
  driver: H + "ac-servo-drive-e1-800x800.png",
  "driver-e2": H + "ac-servo-drive-e2-800x800.png",
  fuso: H + "ballscrews-precision-ground-800x800.png",
  "fuso-laminado": H + "ballscrews-rolled-800x800.png",
  "guia-hg": H + "linear-guideway-hg-800x800.png",
  "guia-eg": H + "linear-guideway-eg-800x800.png",
  "guia-mg": H + "linear-guideway-mg-800x800.png",
  "guia-rg": H + "linear-guideway-rg-800x800.png",
  kk: H + "ball-screw-driven-stages-kk-800x800.png",
  ka: H + "ball-screw-driven-stages-ka-800x800.png",
  ks: H + "ball-screw-driven-stages-ks-800x800.png"
};
const DIR = "assets/automacao/fotos";
fs.mkdirSync(DIR, { recursive: true });
await Promise.all(Object.entries(FOTOS).map(async ([key, url]) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const type = r.headers.get("content-type") || "";
    if (!r.ok || !type.startsWith("image/")) throw new Error(r.status + " " + type);
    const buf = Buffer.from(await r.arrayBuffer());
    const ext = type.includes("webp") ? "webp" : type.includes("jpeg") ? "jpg" : "png";
    fs.writeFileSync(`${DIR}/${key}.${ext}`, buf);
    console.log("FOTO", key, buf.length, crypto.createHash("sha1").update(buf).digest("hex"));
  } catch (e) {
    console.log("FOTO FALHOU", key, String(e.message || e));
  }
}));
