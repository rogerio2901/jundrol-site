// patch26 (Ghass 2026-11-18): "Treinamentos AIP" -> "Programa AIP"; page rewritten with the ideas of the
// NSK AIP page (como funciona, serviço AIP, melhoria contínua). URL stays /treinamentos/.
import fs from "node:fs";
import crypto from "node:crypto";
const sha = b => crypto.createHash("sha1").update(b).digest("hex");
const rep = (s, from, to, file, n = 1) => {
  if (s.split(from).length !== n + 1) throw new Error("patch26 anchor count != " + n + " in " + file + ": " + from.slice(0, 70));
  return s.split(from).join(to);
};

let f = "build.mjs", s = fs.readFileSync(f, "utf8");

// Menu, footer, home shortcut, empresa page.
s = rep(s, `['/treinamentos/', 'Treinamentos AIP']`, `['/treinamentos/', 'Programa AIP']`, f);
s = rep(s, `<a href="/treinamentos/">Treinamentos AIP</a>`, `<a href="/treinamentos/">Programa AIP</a>`, f);
s = rep(s, `<strong>Treinamentos AIP</strong><small>Para equipes de manutenção</small>`, `<strong>Programa AIP</strong><small>Melhoria dos rolamentos da sua fábrica</small>`, f);
s = rep(s, `<h3>Treinamentos AIP</h3><p>Treinamentos gratuitos com equipe especializada e vans equipadas, sujeitos a condições e disponibilidade.</p>`,
  `<h3>Programa AIP</h3><p>Avaliação dos rolamentos na sua fábrica, recomendações e treinamento da equipe, em parceria com a NSK.</p>`, f);

// The page itself.
const a = s.indexOf("/* ---------- Training ---------- */");
const b = s.indexOf("/* ---------- Quote ---------- */");
if (a < 0 || b < a) throw new Error("patch26: training page not found");
const STEPS = [
  ["Avaliação", "Visitamos a fábrica, coletamos dados e entendemos os problemas das máquinas."],
  ["Recomendação", "Indicamos a solução e mostramos a economia esperada antes de começar."],
  ["Implementação", "Ajudamos na instalação e nos testes, e ajustamos o que for preciso."],
  ["Validação", "Acompanhamos o desempenho para confirmar o resultado previsto."],
  ["Extensão", "Levamos o que deu certo para outras máquinas e aplicações."]
];
const SERV = [
  ["search", "Levantamento", ["Visita à fábrica e à oficina", "Mapa do processo", "Referência cruzada de rolamentos"]],
  ["list", "Seleção", ["Revisão das aplicações", "Apoio no projeto de máquinas", "Conversão de peças de fabricante", "Diagnóstico"]],
  ["users", "Treinamento", ["Produto e aplicação de rolamentos", "Treinamento AIP", "Conteúdo específico do setor"]],
  ["busca-ok", "Inspeção", ["Condição dos rolamentos", "Análise de falhas", "Lubrificação", "Material e medidas"]]
];
const GANHOS = ["Mais confiabilidade e menos paradas", "Mais produtividade", "Mais segurança na operação", "Equipe treinada", "Estoque menor, liberando capital de giro", "Menor custo total"];
const WA = "Olá, equipe Jund-Rol! Gostaria de saber mais sobre o Programa AIP.\\nEmpresa: \\nCidade: \\nMáquinas ou aplicação: ";
const PAGE = `/* ---------- Programa AIP (patch26) ---------- */
page({
  url: '/treinamentos/', current: '/treinamentos/',
  title: 'Programa AIP: melhoria de ativos com a NSK',
  description: 'Programa AIP da NSK com a Jund-Rol: avaliação dos rolamentos na sua fábrica, recomendação, implementação e acompanhamento dos resultados.',
  ld: [crumbsLd([['Início', '/'], ['Programa AIP', '/treinamentos/']])],
  body: \`\${breadcrumb([['Início', '/'], ['Programa AIP', '/treinamentos/']])}
<section class="page-head wrap">
  <h1>Programa AIP</h1>
  <p>O AIP é o programa de melhoria de ativos da NSK. Como distribuidor, a Jund-Rol vai até a sua fábrica, analisa os rolamentos das máquinas e indica o que mudar para reduzir paradas e custos.</p>
  <div class="button-row">
    \${btnWa('${WA}', 'Falar sobre o Programa AIP', 'btn-lg')}
  </div>
</section>
<section class="section wrap" aria-labelledby="aip-como">
  <h2 id="aip-como">Como funciona</h2>
  <ol class="aip-steps">
${STEPS.map(([t, d], i) => `    <li><span class="aip-n">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join("\n")}
  </ol>
</section>
<section class="section wrap" aria-labelledby="aip-servico">
  <h2 id="aip-servico">Serviço AIP</h2>
  <ul class="why-grid aip-grid">
${SERV.map(([ic, t, items]) => `    <li>\${icon('${ic}')}<h3>${t}</h3><ul class="aip-items">${items.map(x => `<li>${x}</li>`).join("")}</ul></li>`).join("\n")}
  </ul>
</section>
<section class="section wrap" aria-labelledby="aip-melhoria">
  <h2 id="aip-melhoria">Melhoria contínua</h2>
  <p class="aip-lead">Cada etapa é medida. O que funciona numa máquina vira padrão para as outras.</p>
  <ul class="check-list aip-ganhos">
${GANHOS.map(g => `    <li>\${icon('check')}<span>${g}</span></li>`).join("\n")}
  </ul>
</section>
<section class="wrap note-box">
  <p><strong>Condições e agenda são combinadas no atendimento.</strong> Também é possível falar pelo telefone <a href="\${PHONE1.href}" data-track="phone_click">\${PHONE1.label}</a> ou pelo e-mail <a href="mailto:\${C.emails[0]}" data-track="email_click">\${C.emails[0]}</a>.</p>
</section>
\${finalCta('Quer avaliar as máquinas da sua fábrica?', 'Conte pelo WhatsApp quais equipamentos dão mais problema. A equipe retorna com os próximos passos.')}\`
});

`;
s = s.slice(0, a) + PAGE + s.slice(b);
fs.writeFileSync(f, s);
console.log("PATCHED", f, sha(s));

const CSS = `/* patch26: Programa AIP page. */
.aip-steps { list-style: none; margin: 20px 0 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; }
.aip-steps li { padding: 20px; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
.aip-n { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--brand); color: #fff; font-weight: 700; margin-bottom: 10px; }
.aip-steps h3 { font-size: 1.05rem; margin: 0 0 6px; }
.aip-steps p { margin: 0; color: var(--ink-2); font-size: .95rem; }
.aip-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 20px; }
.aip-items { margin: 8px 0 0; padding-left: 18px; color: var(--ink-2); }
.aip-items li { margin: 3px 0; padding: 0; border: 0; border-radius: 0; background: none; }
.aip-lead { color: var(--ink-2); margin: 8px 0 16px; }
.aip-ganhos { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 32px; padding: 0; }
@media (max-width: 1000px) { .aip-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); } .aip-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 600px) { .aip-steps, .aip-grid, .aip-ganhos { grid-template-columns: 1fr; } }
`;
f = "src/styles.css";
let c = fs.readFileSync(f, "utf8");
if (!c.includes("patch26:")) c += "\n" + CSS;
fs.writeFileSync(f, c);
console.log("PATCHED", f, sha(c));
