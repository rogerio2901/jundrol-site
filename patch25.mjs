// patch25 (Ghass, PDF "Site alterações" 2026-11-18): new hero text, hero photo -> block of 3 photos,
// automação header text, 3D viewer -> "Por que comprar da Jund-Rol", hours Mon-Fri 8h-17h30.
import fs from "node:fs";
import crypto from "node:crypto";
const sha = b => crypto.createHash("sha1").update(b).digest("hex");
const rep = (s, from, to, file) => {
  if (s.split(from).length !== 2) throw new Error("patch25 anchor not unique in " + file + ": " + from.slice(0, 70));
  return s.replace(from, () => to);
};

// Free-licence photos (unsplash.com/license), downloaded at build time; portrait crops.
const FOTOS = [
  ["estoque", "photo-1544456457-52c38b3cda5a", "center", "Prateleiras com estoque de rolamentos"],
  ["tecnico", "photo-1528953030358-b0c7de371f1f", "faces,center", "Técnico conferindo uma peça com paquímetro"],
  ["embalagem", "photo-1566576721346-d4a3b4eaeb55", "center", "Pedido embalado sendo entregue ao cliente"]
];
fs.mkdirSync("assets/home", { recursive: true });
const ok = [];
for (const [name, id, crop, alt] of FOTOS) {
  const url = `https://images.unsplash.com/${id}?w=480&h=640&fit=crop&crop=${crop}&q=72&fm=webp`;
  try {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (site build)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length < 5000 || b.subarray(8, 12).toString() !== "WEBP") throw new Error("not webp, " + b.length + " bytes");
    fs.writeFileSync(`assets/home/${name}.webp`, b);
    console.log("FOTOHOME", name, b.length, sha(b));
    ok.push([name, alt]);
  } catch (e) { console.log("FOTOHOME-FALHOU", name, e.message); }
}

let f = "build.mjs", s = fs.readFileSync(f, "utf8");

// 1. Hero text.
s = rep(s, `<h1>Rolamentos, correias e mancais para a indústria.</h1>
      <p class="hero-lead">Distribuidora em Jundiaí desde 1988, atendendo empresas de todo o Brasil.</p>`,
`<h1>Soluções industriais para manter sua empresa em movimento.</h1>
      <p class="hero-lead">Desde 1988, a JUND-ROL fornece rolamentos, mancais, correias, vedações, lubrificantes e soluções em movimentação linear e automação industrial.</p>
      <p class="hero-lead hero-lead-2">Atendimento especializado, identificação de componentes e alternativas entre fabricantes para atender às necessidades da sua operação.</p>`, f);

// 2. Hero photo -> 3 photos with rounded corners (only if all 3 downloaded; otherwise keep the old photo).
if (ok.length === 3) {
  s = rep(s, `<figure class="hero-art">
      <img src="/assets/empresa-fachada.avif" alt="Fachada da loja Jund-Rol Rolamentos em Jundiaí" width="720" height="547" fetchpriority="high">
      <figcaption class="hero-tag"><b>1988</b><span>Fundada em Jundiaí</span></figcaption>
    </figure>`,
`<div class="hero-art hero-trio">
      ${ok.map(([n, alt], i) => `<img src="/assets/home/${n}.webp" alt="${alt}" width="480" height="640"${i === 0 ? ' fetchpriority="high"' : ' decoding="async"'}>`).join("\n      ")}
    </div>`, f);
  s = rep(s, `preload: \`<link rel="preload" href="/assets/empresa-fachada.avif" as="image">`, `preload: \`<link rel="preload" href="/assets/home/estoque.webp" as="image">`, f);
}

// 3. Automação section header text.
s = rep(s, `<h2 id="auto-titulo" class="auto-title">Automação industrial</h2>`,
  `<h2 id="auto-titulo" class="auto-title">Automação industrial e movimentação de precisão</h2>`, f);
s = rep(s, `<p class="auto-lead">Servomotores, drivers e robôs SCARA HIWIN, além de guias lineares, patins e fusos de esferas para máquinas e linhas de produção.</p>
        <p>A equipe ajuda a escolher o modelo pela carga, pelo curso e pela aplicação.</p>`,
`<p class="auto-lead">A tecnologia que transforma movimento em produtividade.</p>
        <p>Conheça as soluções HIWIN em guias lineares, patins, fusos de esferas, servomotores, drivers e robôs industriais para máquinas, equipamentos e sistemas automatizados.</p>`, f);

// 4. 3D viewer -> "Por que comprar da Jund-Rol".
const a = s.indexOf(`<section class="section viewer3d-section"`);
const b = s.indexOf(`</section>`, a) + `</section>`.length;
if (a < 0 || !s.slice(a, b).includes("data-viewer3d")) throw new Error("patch25: 3D section not found");
const WHY = [
  ["selo", "Desde 1988", "Experiência no fornecimento de componentes para manutenção industrial."],
  ["busca-ok", "Identificação de componentes", "Auxílio na identificação por código, medidas, foto ou referência."],
  ["caixa", "Diversidade de soluções", "Produtos para manutenção, transmissão, lubrificação e automação."],
  ["fone", "Atendimento comercial", "Suporte à escolha de produtos, consulta de disponibilidade e orçamento."]
];
s = s.slice(0, a) + `<section class="section why-buy" aria-labelledby="porque-titulo">
  <div class="wrap">
    <h2 id="porque-titulo" class="section-title">Por que comprar da Jund-Rol</h2>
    <ul class="why-buy-grid">
${WHY.map(([ic, t, d]) => `      <li>\${icon('${ic}')}<h3>${t}</h3><p>${d}</p></li>`).join("\n")}
    </ul>
  </div>
</section>` + s.slice(b);

// Icons for the new section.
s = rep(s, `const ICONS = {\n`, `const ICONS = {
  selo: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/>',
  'busca-ok': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/><path d="m7.8 10.6 1.9 1.9 3.2-3.6"/>',
  caixa: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  fone: '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.6"/><rect x="17" y="13" width="4" height="6" rx="1.6"/><path d="M19 19c0 1.6-2.2 2.5-5.5 2.5"/>',
`, f);

// 5. Hours.
s = rep(s, `const HOURS = [['Segunda-feira', '8h às 17h'], ['Terça a sexta', '8h às 17h30'], ['Sábado e domingo', 'Fechado']];`,
  `const HOURS = [['Segunda a sexta', '8h às 17h30'], ['Sábado e domingo', 'Fechado']];`, f);

fs.writeFileSync(f, s);
console.log("PATCHED", f, sha(s));

const CSS = `/* patch25: hero block of 3 photos + "Por que comprar" section. */
.hero-art.hero-trio { aspect-ratio: auto; box-shadow: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: center; }
.hero-trio img { position: static; width: 100%; height: auto; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 16px; box-shadow: 0 18px 40px rgba(0, 0, 0, .35); display: block; }
.hero-lead-2 { margin-top: -6px; }
.why-buy-grid { list-style: none; margin: 0; padding: 32px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 30px 48px; background: #f5f6f8; border-radius: 16px; }
.why-buy-grid li { margin: 0; }
.why-buy-grid .icon { width: 24px; height: 24px; color: var(--ink); margin-bottom: 8px; }
.why-buy-grid h3 { font-size: 1.1rem; margin: 0 0 4px; }
.why-buy-grid p { margin: 0; color: var(--ink-2); }
@media (max-width: 600px) { .why-buy-grid { grid-template-columns: 1fr; padding: 22px; gap: 22px; } }
`;
f = "src/styles.css";
let c = fs.readFileSync(f, "utf8");
if (!c.includes("patch25:")) c += "\n" + CSS;
fs.writeFileSync(f, c);
console.log("PATCHED", f, sha(c));
