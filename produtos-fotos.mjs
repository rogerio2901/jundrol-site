// Downloads each product's own manufacturer photo into assets/produtos/<product id>.<ext>.
// A photo that fails to download is skipped and the product keeps its line image.
import fs from "node:fs";
import crypto from "node:crypto";

const NSK = "https://www.nsk.com/adobe/dynamicmedia/deliver/";
const NSKC = "https://www.nsk.com/content/nsk/am/en/products/";
const HW = "https://hiwin.com/wp-content/uploads/2026/08/";
const IKO = "https://www.ikont.co.jp/eg/sites/english/files/products/";
const FOTOS = {
  "rolamentos-de-esferas": NSK + "dm-aid--46ef2497-b3ac-4920-ba01-f1d6bd76ddcb/p-dgbb-spacea-hybrid-3comp-500x500.jpg?quality=85",
  "contato-angular": NSK + "dm-aid--2292c030-e770-4696-8721-f3996235baf4/p-acbb-2comp.jpg?quality=85",
  "rolamentos-rolamentos-de-esferas-combinados": NSKC + "bearings/ball-bearings/angular-contact-ball-bearings/matched-angular-contact-ball-bearings/_jcr_content/root/fullWidthImageAndText/image.coreimg.jpeg/1770145891329/3-pdp-angular-contact-2-matched-angular-contact-ball-bearings-874x555.jpeg",
  "rolamentos-rolamentos-de-duas-carreiras-de-esferas-de-contato-angular": NSKC + "bearings/ball-bearings/angular-contact-ball-bearings/double-row-angular-contact-ball-bearing/_jcr_content/root/fullWidthImageAndText/image.coreimg.jpeg/1770140370129/2-pdp-angular-contact-3-double-row-angular-contact-ball-bearings-874x555.jpeg",
  "rolamentos-rolamentos-de-esferas-de-quatro-pontos-de-contato": NSKC + "bearings/ball-bearings/angular-contact-ball-bearings/contact-ball-bearings-4-points/_jcr_content/root/fullWidthImageAndText/image.coreimg.jpeg/1771268388274/4-pdp-angular-contact-4-four-point-contact-ball-bearings-874x555.jpeg",
  "rolamentos-autocompensadores-de-esferas": NSKC + "bearings/ball-bearings/self-aligning-ball-bearings/_jcr_content/root/fullWidthImageAndText/image.coreimg.jpeg/1774287375436/pdp-self-aligning-874x555.jpeg",
  "rolos-cilindricos": NSK + "dm-aid--076348b1-7be4-4896-81b1-904add837107/p-crb-full-complement-2comp-500x500.jpg?quality=85",
  "rolos-conicos": NSK + "dm-aid--34cd5c3b-30d9-4605-a705-82c678813f18/p-trb-thin-section-pressed-steel-cage-2comp.jpg?quality=85",
  "rolamentos-autocompensadores-de-rolos": NSK + "dm-aid--b5a4970e-31e4-4908-9487-128a0b52b9f9/p-srb-pressed-steel-cage-5comp-500x5002.jpg?quality=85",
  "rolamentos-axiais": NSK + "dm-aid--3d38d2ff-b572-4d91-9769-091d6775f235/p-dgbb-th-cut.jpg?quality=85",
  "rolamentos-rolamentos-axiais-autocompensadores-de-rolos": NSK + "dm-aid--c4e8b3d7-3abe-4c27-99d3-744219bb0174/p-crb-thrust-brass-cage-cut.jpg?quality=85",
  "rolamentos-rolamentos-com-fixacao-por-parafuso": NSK + "dm-aid--a05cdef1-7f67-4f3c-88a5-896db0e5ae3a/p-bu-rhp-self-lube-5comp.jpg?quality=85",
  "rolamentos-rolamentos-rigidos-de-esfera-em-inox": NSKC + "bearings/ball-bearings/deep-groove-ball-bearings/es1-stainless-steel-deep-groove-ball-bearings/_jcr_content/root/fullWidthImageAndText/image.coreimg.jpeg/1771876943062/pdp-deep-groove-2-corrosion-resistant-es1-deep-groove-ball-bearings-874x555.jpeg",
  "rolamentos-automotivos-rolamentos-de-rodas": NSK + "dm-aid--8ef545da-5f1f-4504-a9b2-df433d0ca74a/p-hub-hub-unit-bearings.jpg?quality=85",
  "rolamentos-automotivos-rolamentos-de-cambio": NSK + "dm-aid--f819b7bf-2002-4850-a785-403e3eb82b4a/p-automatic-transmission-2comp.png?quality=85",
  "rolamentos-automotivos-rolamentos-de-alternador": NSK + "dm-aid--d1c6e281-0baf-4b59-b3a5-bec7e87b6675/p-dgbb-altenator-3comp.jpg?quality=85",
  "rolamentos-automotivos-rolamentos-de-ar-condicionado": NSK + "dm-aid--6fef4bfd-92a5-4b84-9129-fc019da47d92/p-auto-thin-cross-section-4comp.jpg?quality=85",
  "rolamentos-agulhas": IKO + "907c699765bc98fd3f6792ce128c063e48857c98f23d5bfb85e87d10e008b294325d2084416a14b6f68f6675f1f1eb10/N004.jpg",
  "rolamentos-rolamentos-de-agulha-macicos": IKO + "907c699765bc98fd3f6792ce128c063e48857c98f23d5bfb85e87d10e008b294325d2084416a14b6f68f6675f1f1eb10/N004.jpg",
  "rolamentos-coroas-de-agulha": IKO + "e3f977972c57a77c62e4fe2bbd46a419c3becbb40ca80d4c91c09e17b8e2b0ebeb279f1f0bd567aa0a8fcd9cfcd5dce0/N002.jpg",
  "rolamentos-buchas-de-agulha": IKO + "2fad8ab6aa661ce7b4710c9df823bb4d3f8fa400afed80ba284416766fd94040129fc8073ff4334b53a09384a3806389/N001.jpg",
  "rolamentos-rolamentos-de-agulha-sem-borda": IKO + "e19fe4e72a2b1686736ed1101b2a8918e197f405f2d97eadfc200ec6f076efa4f4a41d3129a0c6cc093c007d3d61c304/N005.jpg",
  "rolamentos-rolamentos-de-agulha-combinados": IKO + "a1020bfdf0e4714c4c685d62459f3eae7f0f6e71e08474888284ada7b5f92ebd1a2bdd0c432fc47efee1236f63ad2679/N008-2.jpg",
  "rolamentos-aneis-internos": IKO + "42512536c52876e35102ec6d70b5db3918c51da94d59920fd87530fafb2e7cb9402ce874ab88bcf7703a84ae998ddf9b/IRT.jpg",
  "rolamentos-rolamentos-de-rolete": IKO + "43ac77b07bb542c76951f2fcf60dcd5d2204d0a734145f9526f60eb3dd2d318afeddd67fc752ca977cb0976928f5998e/N010.jpg",
  "rolamentos-rotulas-esfericas": IKO + "ccce572aa776b1a9737c3df10ffa9726c14675555b4d062a796301a99ed5a88ef0aae4249f2c1bcadadff4b6e5621ab1/N032.jpg",
  "rolamentos-rolos-cruzados": IKO + "57552c49d1bf7488fd44df5a13411a545cf56e39ad5cc7c303898bdfd57c84073ce8392d4ea2fd154b85da667c89fc12/N027.jpg",
  "rolamentos-roldanas": IKO + "d26546a26591f4d194865a8a1cd5798bf3b71dc8013ffb0ba67e111da04f57a49831b042e104358292486c4fa856c986/N022.jpg",
  "movimentacao-linear-rolamentos-lineares": IKO + "f82010b8e748f3544b5c6fb15b4ae136a648c92bb83a72f95a00bb3da4bb140ccbad3d425fc4ae156b364e251f4d7d5c/C030.jpg",
  "guias-lineares": HW + "linear-guideway-hg-800x800.png",
  "movimentacao-linear-guia-linear": HW + "linear-guideway-hg-800x800.png",
  "movimentacao-linear-guia-linear-de-esferas": HW + "linear-guideway-eg-800x800.png",
  "movimentacao-linear-guia-linear-de-esferas-em-miniatura": HW + "linear-guideway-mg-800x800.png",
  "movimentacao-linear-guia-linear-de-esferas-para-alta-carga": HW + "linear-guideway-hg-800x800.png",
  "movimentacao-linear-guia-linear-de-rolos-de-alta-rigidez": HW + "linear-guideway-rg-800x800.png",
  "fusos-esferas": HW + "ballscrews-precision-ground-800x800.png",
  "movimentacao-linear-fusos-de-esferas-laminados": HW + "ballscrews-rolled-800x800.png",
  "movimentacao-linear-fusos-de-esferas-laminados-retificados": HW + "ballscrews-precision-ground-800x800.png",
  "movimentacao-linear-servo-motores": HW + "ac-servo-motors-em1-800x800.png",
  "movimentacao-linear-robos-industriais": HW + "robots-ra605-909-gc-800x800.png",
  "movimentacao-linear-linha-robotica": HW + "robots-rs405-lu-800x800.png",
  "movimentacao-linear-atuadores-lineares": HW + "ball-screw-driven-stages-kk-800x800.png",
  "lubrificantes-yokes-magneticos-magnavis": "https://magnaflux.com/Files/Images/MPI-Equipment/Y-7-wo-lead.png?Medium",
  "lubrificantes-luminaria-de-luz-ultravioleta": "https://magnaflux.com/Files/Images/UV-lamps/EV6000.jpg?Medium",
  "lubrificantes-sonotech": "https://magnaflux.com/Files/Images/Ultrasonic-Couplants0Copy/020-Soundsafe-Group.jpg?Medium",
  "grau-alimenticio": "https://rocol.com/wp-content/uploads/2026/02/20160217090723_FOODLUBE-Universal-Grease-2-380g-lo.png"
};
// Pages whose og:image is the product photo (only sites whose robots.txt allows reading them).
const KTR = "https://www.ktr.com/de/en/products/";
const PAGINAS = {
  "acoplamentos-acoplamentos-ktr-rotex": KTR + "rotex-torsionally-flexible-jaw-couplings/",
  "acoplamentos-acoplamentos-ktr-rotex-gs": KTR + "rotex-gs-backlash-free-servo-couplings/",
  "acoplamentos-acoplamentos-ktr-toolflex": KTR + "toolflex-metal-bellow-type-couplings/",
  "acoplamento-fole": KTR + "toolflex-metal-bellow-type-couplings/",
  "acoplamentos-acoplamentos-ktr-bowex": KTR + "bowex-curved-tooth-gear-couplings/",
  "acoplamentos-acoplamentos-ktr-bowex-fle-pa": KTR + "bowex-curved-tooth-gear-couplings/",
  "acoplamentos-acoplamentos-ktr-radex": KTR + "radex-n-steel-laminae-couplings/",
  "acoplamentos-acoplamentos-elastico-de-lamina": KTR + "radex-n-steel-laminae-couplings/",
  "acoplamento-pinos": KTR + "revolex-flexible-pin-and-bush-coupling/",
  "acoplamentos-acoplamentos-poly": KTR + "poly-norm-torsionally-flexible-fail-safe-shaft-couplings/",
  "acoplamentos-acoplamentos-de-engrenagem-modelo-gm": KTR + "gearex-all-steel-gear-couplings/"
};
const DIR = "assets/produtos";
fs.mkdirSync(DIR, { recursive: true });
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36", accept: "image/avif,image/webp,image/png,image/jpeg,*/*" };
const ogImage = html => {
  const m = html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
  return m ? m[1].replace(/&amp;/g, "&") : null;
};
// Without og:image, take the page's product shot: an <img> whose file name says PRODUKTBILD (KTR's naming) and not an application photo.
const productImg = html => {
  const srcs = [...html.matchAll(/(?:src|data-src|srcset)=["']([^"'\s]+\.(?:png|jpe?g|webp)[^"'\s]*)/gi)].map(m => m[1].replace(/&amp;/g, "&"));
  return { pick: srcs.find(u => /produktbild/i.test(u) && !/anlage|application|einsatz/i.test(u)) || null, srcs };
};
await Promise.all(Object.entries(PAGINAS).map(async ([id, page]) => {
  try {
    const r = await fetch(page, { headers: { ...UA, accept: "text/html" }, signal: AbortSignal.timeout(20000) });
    const html = await r.text();
    const { pick, srcs } = productImg(html);
    const img = ogImage(html) || pick;
    if (!img) throw new Error(r.status + " sem imagem; candidatas: " + srcs.slice(0, 12).join(" "));
    FOTOS[id] = new URL(img, page).href;
    console.log("PRODPAGINA", id, FOTOS[id]);
  } catch (e) {
    console.log("PRODPAGINA FALHOU", id, String(e.message || e));
  }
}));
await Promise.all(Object.entries(FOTOS).map(async ([id, url]) => {
  try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
    const type = r.headers.get("content-type") || "";
    if (!r.ok || !type.startsWith("image/")) throw new Error(r.status + " " + type);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 3000) throw new Error("tiny " + buf.length);
    const ext = type.includes("webp") ? "webp" : type.includes("jpeg") ? "jpg" : "png";
    fs.writeFileSync(`${DIR}/${id}.${ext}`, buf);
    console.log("PRODFOTO", id, buf.length, type);
  } catch (e) {
    console.log("PRODFOTO FALHOU", id, String(e.message || e));
  }
}));
