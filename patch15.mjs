// No quote list: every "orçamento" button opens the WhatsApp chat; /orcamento/ becomes a short page with the WhatsApp button.
import fs from "node:fs";
import crypto from "node:crypto";

const WA_ATTRS = 'target="_blank" rel="noopener" data-track="whatsapp_click"';
const QUOTE_PAGE = `/* ---------- Quote ---------- */
page({
  url: '/orcamento/', current: '/orcamento/',
  title: 'Solicitar orçamento pelo WhatsApp',
  description: 'Peça orçamento de rolamentos, mancais, correias e componentes industriais pelo WhatsApp da Jund-Rol. Envie o código, as medidas ou uma foto da peça.',
  ld: [crumbsLd([['Início', '/'], ['Solicitar orçamento', '/orcamento/']])],
  body: \`\${breadcrumb([['Início', '/'], ['Solicitar orçamento', '/orcamento/']])}
<section class="page-head wrap quote-simple">
  <h1>Solicitar orçamento</h1>
  <p>Envie o código, as medidas ou uma foto da peça pelo WhatsApp. A equipe responde com preço, disponibilidade e prazo.</p>
  <div class="button-row"><a class="btn btn-wa btn-lg" href="\${QUOTE_WA}" ${WA_ATTRS} data-quote-wa>\${icon('whatsapp')}<span>Pedir orçamento pelo WhatsApp</span></a></div>
  <p class="small">WhatsApp \${WA_LABEL} · Telefone <a href="\${PHONE1.href}" data-track="phone_click">\${PHONE1.label}</a> · E-mail <a href="mailto:\${C.emails[0]}" data-track="email_click">\${C.emails[0]}</a></p>
</section>\`
});
false && page({`;

const EDITS = [
  ["build.mjs", "const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;",
    "const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;\nconst QUOTE_WA = waLink('Olá, equipe Jund-Rol! Gostaria de solicitar um orçamento.');"],
  // Header: no list link.
  ["build.mjs", "      <a class=\"quote-link\" href=\"/orcamento/\" aria-label=\"Lista de orçamento\" data-quote-link>${icon('list')}<span class=\"quote-link-text\">Lista</span><span class=\"quote-badge\" data-quote-count hidden>0</span></a>\n", ""],
  // Empty search: the WhatsApp button next to it already covers "peça não encontrada".
  ["build.mjs", "      <a class=\"btn btn-primary\" href=\"/orcamento/\" data-empty-quote>Adicionar como peça não encontrada</a>\n", ""],
  // Product page: quantity + "Adicionar ao orçamento" replaced by the WhatsApp request.
  ["build.mjs", `      <div class="field field-qty">
        <label for="qtd">Quantidade</label>
        <div class="stepper" data-stepper>
          <button type="button" data-step="-1" aria-label="Diminuir quantidade">\${icon('minus')}</button>
          <input id="qtd" type="number" inputmode="numeric" min="1" max="9999" value="1">
          <button type="button" data-step="1" aria-label="Aumentar quantidade">\${icon('plus')}</button>
        </div>
      </div>
      <button class="btn btn-primary btn-lg" type="button" data-add="\${p.id}" data-qty-from="qtd">\${icon('plus')}Adicionar ao orçamento</button>
      <a class="btn btn-wa btn-lg" href="\${waLink(waText)}" target="_blank" rel="noopener" data-track="whatsapp_click">\${icon('whatsapp')}Consultar disponibilidade e preço</a>
      <p class="small">Preço, disponibilidade e prazo são confirmados pela equipe. Adicionar à lista não gera pedido.</p>`,
    `      <a class="btn btn-wa btn-lg" href="\${waLink(waText)}" target="_blank" rel="noopener" data-track="whatsapp_click">\${icon('whatsapp')}Pedir orçamento pelo WhatsApp</a>
      <p class="small">Preço, disponibilidade e prazo são confirmados pela equipe na conversa.</p>`],
  ["build.mjs", "/* ---------- Quote ---------- */\npage({", QUOTE_PAGE],
  // Texts that mentioned the list.
  ["build.mjs", "Adicione os itens à lista e consulte preço e disponibilidade.", "Peça o orçamento pelo WhatsApp."],
  ["build.mjs", "'Adicione os itens à lista ou descreva a peça com código, medidas e aplicação. Preço, disponibilidade e prazo são confirmados no atendimento.'", "'Envie o código, as medidas ou a aplicação da peça pelo WhatsApp. Preço, disponibilidade e prazo são confirmados no atendimento.'"],
  ["build.mjs", "'Monte a lista de orçamento com os itens do catálogo ou descreva as peças que precisa repor.'", "'Envie pelo WhatsApp os códigos ou a descrição das peças que precisa repor.'"],
  ["build.mjs", "'Envie a lista de componentes, o código ou as medidas da peça. A equipe confere as opções e responde pelo canal que você indicar.'", "'Envie o código, as medidas ou uma foto da peça pelo WhatsApp. A equipe confere as opções e responde.'"],
  ["build.mjs", "<p>Mande a foto, as medidas ou o código pelo WhatsApp, ou monte a lista de orçamento no site.</p>", "<p>Mande a foto, as medidas ou o código pelo WhatsApp.</p>"],
  // app.js: no crash without the removed buttons; catalogue page link goes to WhatsApp; old ?codigo= links prefill the message.
  ["src/app.js", "  $('[data-empty-quote]', root).addEventListener('click', e => {", "  $('[data-empty-quote]', root)?.addEventListener('click', e => {"],
  ["src/app.js", "    quote.href = `/orcamento/?descricao=${encodeURIComponent(`Item do catálogo, página ${n} (${titles.get(n) || ''})`)}`;",
    "    quote.href = waHref(`Olá, equipe Jund-Rol! Gostaria de um orçamento de um item do catálogo, página ${n} (${titles.get(n) || ''}).`);\n    quote.target = '_blank'; quote.rel = 'noopener';"],
  ["src/app.js", "/* ---------- Quote page ---------- */",
    `// WhatsApp link with a message, using the number of the floating WhatsApp button on every page.
function waHref(text) {
  const a = $('.floating-wa');
  const u = new URL(a ? a.href : 'https://wa.me/5511996041937');
  return \`\${u.origin}\${u.pathname}?text=\${encodeURIComponent(text)}\`;
}
// Old links /orcamento/?codigo=... or ?descricao=... now prefill the WhatsApp message.
(() => {
  const btn = $('[data-quote-wa]');
  if (!btn) return;
  const p = new URLSearchParams(location.search);
  const item = (p.get('codigo') || p.get('descricao') || '').trim().slice(0, 200);
  const qty = parseInt(p.get('qtd'), 10);
  if (item) btn.href = waHref(\`Olá, equipe Jund-Rol! Gostaria de um orçamento de: \${item}\${qty > 1 ? \` (quantidade: \${qty})\` : ''}.\`);
})();

/* ---------- Quote page ---------- */`],
  ["src/catalogos.js", "<a href=\"/orcamento/?codigo=${encodeURIComponent(q)}\">envie o código para a equipe</a>",
    "<a href=\"${waHref(`Olá, equipe Jund-Rol! Não encontrei o código ${q} nos catálogos. Podem me ajudar?`)}\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_click\">envie o código para a equipe pelo WhatsApp</a>"],
  ["src/catalogos.js", "const $ = (s, el = document) => el.querySelector(s);",
    "const $ = (s, el = document) => el.querySelector(s);\nconst waHref = text => { const a = $('.floating-wa'); const u = new URL(a ? a.href : 'https://wa.me/5511996041937'); return `${u.origin}${u.pathname}?text=${encodeURIComponent(text)}`; };"],
  ["src/styles.css", "@media print {", `/* ---------- Quote without list ---------- */
.order-box { grid-template-columns: 1fr; }
.quote-simple { padding-bottom: 56px; }
.quote-simple .button-row { margin: 24px 0 16px; }
@media print {`]
];

const out = {};
for (const [file, from, to] of EDITS) {
  const s = out[file] ?? fs.readFileSync(file, "utf8");
  if (s.split(from).length !== 2) throw new Error("anchor not unique in " + file + ": " + from.slice(0, 60));
  out[file] = s.replace(from, () => to);
}
// Every remaining /orcamento/ button or link opens the WhatsApp chat.
let b = out["build.mjs"];
b = b.replace(/href="\/orcamento\/"(?! data-quote-wa)/g, () => 'href="${QUOTE_WA}" ' + WA_ATTRS);
// Privacy policy: there is no form and nothing kept in the browser.
b = b.replace(/<p>O formulário pede nome[^\n]*?<\/p>/, () => '<p>O site não tem formulário de orçamento. O pedido é feito na conversa do WhatsApp, com as informações que você escolher enviar.</p>');
b = b.replace(/<p>Os itens da lista de orçamento[^\n]*?<\/p>/, () => '<p>O site não guarda dados de orçamento no navegador.</p>');
out["build.mjs"] = b;
for (const [file, s] of Object.entries(out)) {
  fs.writeFileSync(file, s);
  console.log("PATCHED", file, crypto.createHash("sha1").update(s).digest("hex"));
}
