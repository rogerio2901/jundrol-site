// Barlow fonts (less "template" look) and logo image for link previews.
import fs from "node:fs";
import crypto from "node:crypto";
const FONTS = {"barlow-400": ["barlow/v13/7cHpv4kjgoGqM7E_DMs5", "4f0f26f139db2a7eee91dca038012399b3abdc47"], "barlow-500": ["barlow/v13/7cHqv4kjgoGqM7E3_-gs51os", "ad8e9490a983a615bfe43dcd4ad332e611178948"], "barlow-600": ["barlow/v13/7cHqv4kjgoGqM7E30-8s51os", "800311e32df4fd8460628e4927d5231cdd21757f"], "barlow-700": ["barlow/v13/7cHqv4kjgoGqM7E3t-4s51os", "25ba8a978a3a493ec9f835f7f2cdefe16b55b295"], "barlow-sc-600": ["barlowsemicondensed/v16/wlpigxjLBV1hqnzfr-F8sEYMB0Yybp0mudRfp66_B2sl", "1a7f43699de70232a85e71f888b4d3d1301a1dca"], "barlow-sc-700": ["barlowsemicondensed/v16/wlpigxjLBV1hqnzfr-F8sEYMB0Yybp0mudRfw6-_B2sl", "eb34aa6d1f4db0c29b41d093be89b1c7ca0b6784"]};
const EDITS = [["src/styles.css", "@font-face { font-family: \"Manrope\"; src: url(\"/assets/manrope-latin.woff2\") format(\"woff2\"); font-weight: 200 800; font-display: swap; }\n@font-face { font-family: \"Archivo\"; src: url(\"/assets/archivo-latin.woff2\") format(\"woff2\"); font-weight: 600 800; font-display: swap; }", "@font-face { font-family: \"Barlow\"; src: url(\"/assets/barlow-400.woff2\") format(\"woff2\"); font-weight: 400; font-display: swap; }\n@font-face { font-family: \"Barlow\"; src: url(\"/assets/barlow-500.woff2\") format(\"woff2\"); font-weight: 500; font-display: swap; }\n@font-face { font-family: \"Barlow\"; src: url(\"/assets/barlow-600.woff2\") format(\"woff2\"); font-weight: 600; font-display: swap; }\n@font-face { font-family: \"Barlow\"; src: url(\"/assets/barlow-700.woff2\") format(\"woff2\"); font-weight: 700; font-display: swap; }\n@font-face { font-family: \"Barlow Semi Condensed\"; src: url(\"/assets/barlow-sc-600.woff2\") format(\"woff2\"); font-weight: 600; font-display: swap; }\n@font-face { font-family: \"Barlow Semi Condensed\"; src: url(\"/assets/barlow-sc-700.woff2\") format(\"woff2\"); font-weight: 700; font-display: swap; }"], ["src/styles.css", "--font: \"Manrope\", system-ui,", "--font: \"Barlow\", system-ui,"], ["src/styles.css", "--font-head: \"Archivo\", \"Manrope\", system-ui, sans-serif;", "--font-head: \"Barlow Semi Condensed\", \"Barlow\", system-ui, sans-serif;"], ["src/styles.css", "line-height: 1.18; margin: 0 0 .5em; color: var(--ink); letter-spacing: -.01em; font-weight: 700; }", "line-height: 1.15; margin: 0 0 .5em; color: var(--ink); font-weight: 700; }"], ["src/styles.css", "h1 { font-size: clamp(2rem, 1.4rem + 2.6vw, 3.25rem); letter-spacing: -.02em; }", "h1 { font-size: clamp(2.1rem, 1.5rem + 2.6vw, 3.4rem); }"], ["src/styles.css", "font-weight: 800; letter-spacing: -.02em; max-width: 14em;", "font-weight: 700; max-width: 14em;"], ["src/styles.css", ".eyebrow { font-family: var(--font-head); font-size: .9rem; font-weight: 700; letter-spacing: .08em;", ".eyebrow { font-family: var(--font-head); font-size: .95rem; font-weight: 700; letter-spacing: .03em;"], ["build.mjs", "<link rel=\"preload\" href=\"/assets/manrope-latin.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n<link rel=\"preload\" href=\"/assets/archivo-latin.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>", "<link rel=\"preload\" href=\"/assets/barlow-400.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n<link rel=\"preload\" href=\"/assets/barlow-sc-700.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>"], ["build.mjs", "image = '/assets/hero.webp', preload", "image = '/assets/og-jundrol.png', preload"], ["build.mjs", "<meta property=\"og:image\" content=\"${SITE}${image}\">", "<meta property=\"og:image\" content=\"${SITE}${image}\"><meta property=\"og:image:type\" content=\"image/png\"><meta property=\"og:image:width\" content=\"1200\"><meta property=\"og:image:height\" content=\"630\"><meta property=\"og:image:alt\" content=\"Logo da Jund-Rol Rolamentos\"><meta name=\"twitter:card\" content=\"summary_large_image\">"]];
const out = {};
for (const [file, from, to] of EDITS) {
  const s = out[file] ?? fs.readFileSync(file, "utf8");
  if (s.split(from).length !== 2) throw new Error("anchor not unique in " + file + ": " + from.slice(0, 60));
  out[file] = s.replace(from, () => to);
}
for (const [file, s] of Object.entries(out)) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
for (const [name, [p, want]] of Object.entries(FONTS)) {
  const dest = "assets/" + name + ".woff2";
  if (!fs.existsSync(dest)) {
    const buf = Buffer.from(await (await fetch("https://fonts.gstatic.com/s/" + p + ".woff2")).arrayBuffer());
    const sha = crypto.createHash("sha1").update(buf).digest("hex");
    if (sha !== want) throw new Error("font checksum mismatch " + name + " " + sha);
    fs.writeFileSync(dest, buf);
  }
  console.log("FONT", name, crypto.createHash("sha1").update(fs.readFileSync(dest)).digest("hex"));
}
