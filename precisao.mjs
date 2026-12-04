// precisao.mjs: página /marcas/nsk/rolamentos-de-precisao/ (rolamentos de super precisão NSK).
// Usa a moldura do site (topo, menu, rodapé) tirada de dist/404.html, como o news.mjs.
// Também coloca links para ela na página da NSK e na linha de rolamentos, e a inclui no sitemap.
// Roda depois do news-menu.mjs e antes do aviso.mjs e do seo.mjs.
// A Jund-Rol só vende (não faz montagem nem análise de spindle): o texto não promete serviço.
import fs from 'node:fs';
import path from 'node:path';

const origin = 'https://jundrol.com.br';
const WA = '5511996041937';
const ROUTE = '/marcas/nsk/rolamentos-de-precisao/';
const TITLE = 'Rolamentos de precisão NSK em SP: spindle e fuso | Jund-Rol';
const DESC = 'Rolamentos de super precisão NSK para spindle e fuso de esferas: contato angular, BNR, NN30 e TAC. Atendemos todo o estado de São Paulo.';
if (TITLE.length > 60 || DESC.length > 155) throw Error('precisao.mjs: título ou descrição longos');

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = n => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

const shell = fs.readFileSync('dist/404.html', 'utf8');
const headAssets = (shell.match(/<link rel="(?:icon|preload|stylesheet)"[^>]*>|<script type="module"[^>]*><\/script>/g) || []).join('\n');
const bodyOpen = shell.slice(shell.indexOf('<body'), shell.indexOf('<main'));
const bodyClose = shell.slice(shell.indexOf('</main>') + 7, shell.lastIndexOf('</html>')).replace(/<\/body>\s*$/, '');
if (!bodyOpen || !bodyClose.includes('<footer')) throw Error('precisao.mjs: moldura do site não encontrada');

const TIPOS = [
  {
    nome: 'Contato angular para spindle',
    series: 'Séries 79, 70 e 72 · alta velocidade BNR e BER',
    texto: 'O tipo mais usado em fusos-árvore (spindles) de centros de usinagem, fresadoras e retíficas. Suportam carga radial e axial ao mesmo tempo e são montados em pares ou conjuntos casados. As séries de alta velocidade BNR e BER, da linha Robust, foram feitas para rotações mais altas com menos aquecimento.'
  },
  {
    nome: 'Rolos cilíndricos de dupla carreira',
    series: 'Séries NN30 e NNU49',
    texto: 'Dão alta rigidez radial e são comuns na dianteira de spindles de tornos e centros de torneamento. O furo cônico permite ajustar a folga interna na montagem.'
  },
  {
    nome: 'Apoio para fuso de esferas',
    series: 'Série TAC B',
    texto: 'Rolamentos de contato angular com ângulo alto (60°), feitos para segurar a carga axial do fuso de esferas nos eixos da máquina. Dão rigidez axial e posicionamento preciso.'
  },
  {
    nome: 'Axiais de contato angular',
    series: 'Séries BAR e BTR',
    texto: 'Usados junto com os rolos cilíndricos de dupla carreira em spindles de torno, para segurar a carga axial nos dois sentidos com alta rigidez.'
  }
];

const CODIGO = [
  ['7014', 'série 70, furo de 70 mm'],
  ['C', 'ângulo de contato de 15° (A5 = 25°)'],
  ['TYN', 'gaiola de poliamida'],
  ['DB', 'arranjo do par (DB, DF ou DT)'],
  ['L', 'pré-carga leve (M = média, H = pesada)'],
  ['P4', 'classe de precisão']
];

const body = `<nav class="breadcrumb wrap" aria-label="Você está aqui"><ol><li><a href="/">Início</a></li><li><a href="/marcas/">Marcas</a></li><li><a href="/marcas/nsk/">NSK</a></li><li><span aria-current="page">Rolamentos de precisão</span></li></ol></nav>
<article class="wrap article prec">
  <header class="article-head">
    <p class="eyebrow">NSK · Super precisão</p>
    <h1>Rolamentos de precisão NSK</h1>
    <p class="article-lead">Rolamentos de super precisão para spindle de máquina-ferramenta e apoio de fuso de esferas. Fornecimento para Jundiaí e todo o estado de São Paulo.</p>
    <div class="button-row"><a class="btn btn-wa" href="${waLink('Olá, equipe Jund-Rol! Gostaria de cotar rolamentos de precisão NSK.')}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}<span>Cotar pelo WhatsApp</span></a><a class="btn btn-outline" href="/orcamento/">Solicitar orçamento${icon('arrow')}</a></div>
  </header>
  <div class="article-body">
<p>Em uma máquina-ferramenta, o rolamento do spindle define boa parte do acabamento da peça, da vibração e da temperatura de trabalho. Por isso esses rolamentos são fabricados em classes de tolerância bem mais apertadas que as de um rolamento comum, como P4 e P2, e costumam ser fornecidos em conjuntos casados.</p>
<h2>Tipos que a Jund-Rol fornece</h2>
<ul class="prec-grid">${TIPOS.map(t => `<li><h3>${esc(t.nome)}</h3><p class="prec-series">${esc(t.series)}</p><p>${esc(t.texto)}</p></li>`).join('')}</ul>
<h2>Como ler o código</h2>
<p>O código de um rolamento de precisão diz quase tudo o que é preciso para a reposição. Um exemplo de contato angular: <strong>7014CTYNDBLP4</strong>.</p>
<dl class="prec-code">${CODIGO.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<p>Na troca, peça o código completo, com todas as letras do final. Dois rolamentos com o mesmo número e sufixos diferentes não se substituem.</p>
<h2>Cuidados na reposição</h2>
<ul>
  <li><strong>Troque o conjunto inteiro.</strong> Rolamentos casados são medidos e pareados na fábrica. Misturar uma peça nova com uma usada, ou peças de conjuntos diferentes, muda a pré-carga.</li>
  <li><strong>Respeite a ordem de montagem.</strong> Os conjuntos trazem uma marca em "V" no anel externo que indica a posição de cada rolamento.</li>
  <li><strong>Lubrificação certa.</strong> Graxa ou óleo-ar conforme o projeto do spindle, sempre na quantidade indicada. Excesso de graxa aquece o rolamento em alta rotação.</li>
  <li><strong>Procedência.</strong> Rolamento de precisão falsificado é difícil de identificar e caro de descobrir na máquina. Veja <a href="/noticias/rolamento-falsificado-como-identificar-original/">como confirmar se o rolamento é original</a>.</li>
</ul>
<h2>O que mandar para cotar</h2>
<ul>
  <li>O código completo gravado no rolamento ou na caixa;</li>
  <li>A quantidade e se é conjunto (par, trio, quádruplo);</li>
  <li>A máquina e o modelo do spindle, se souber;</li>
  <li>Uma foto do rolamento e da caixa, se o código estiver apagado.</li>
</ul>
  </div>
  <aside class="article-cta">
    <h2 class="h4">Cotação de rolamentos de precisão NSK</h2>
    <p>Envie o código ou a foto pelo WhatsApp. Atendemos Jundiaí e todo o estado de São Paulo, com envio para o Brasil.</p>
    <div class="button-row"><a class="btn btn-wa" href="${waLink('Olá, equipe Jund-Rol! Gostaria de cotar rolamentos de precisão NSK. Código:')}" target="_blank" rel="noopener" data-track="whatsapp_click">${icon('whatsapp')}<span>Falar no WhatsApp</span></a><a class="btn btn-outline" href="/marcas/nsk/">Ver a linha NSK${icon('arrow')}</a></div>
  </aside>
</article>`;

const CSS = `<style>
.prec .article-head{padding-top:20px}.prec .article-head .button-row{margin:18px 0 28px}
.prec-grid{list-style:none;padding:0!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px!important;margin:16px 0 8px}
.prec-grid li{padding:18px 20px;border:1px solid var(--line);border-radius:var(--radius-lg);background:#fff}
.prec-grid h3{font-size:1.15rem;margin:0 0 4px}
.prec-grid p{margin:0;font-size:1rem;line-height:1.6}
.prec-grid .prec-series{color:var(--brand);font-weight:700;font-size:.95rem;margin-bottom:8px}
.prec-code{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:16px 0}
.prec-code div{padding:12px 14px;border-radius:var(--radius);background:var(--brand-soft)}
.prec-code dt{font-family:var(--font-head);font-weight:800;font-size:1.3rem;color:var(--brand)}
.prec-code dd{margin:2px 0 0;font-size:.95rem;line-height:1.4}
@media(max-width:650px){.prec-grid{grid-template-columns:1fr}.prec-code{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`;

const crumbs = [['Início', '/'], ['Marcas', '/marcas/'], ['NSK', '/marcas/nsk/'], ['Rolamentos de precisão', ROUTE]];
const ld = [
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: origin + u })) },
  { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Rolamentos de precisão NSK', description: DESC, url: origin + ROUTE, about: { '@type': 'Thing', name: 'Rolamentos de super precisão NSK' }, provider: { '@id': origin + '/#empresa' } }
];

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${origin}${ROUTE}">
<meta name="theme-color" content="#1E04AC">
<meta property="og:locale" content="pt_BR"><meta property="og:type" content="website"><meta property="og:site_name" content="Jund-Rol Rolamentos">
<meta property="og:title" content="${esc(TITLE)}"><meta property="og:description" content="${esc(DESC)}"><meta property="og:url" content="${origin}${ROUTE}">
<meta property="og:image" content="${origin}/assets/og-jundrol.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Logo da Jund-Rol Rolamentos">
${headAssets}
${ld.map(d => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`).join('\n')}
${CSS}
</head>
${bodyOpen}<main id="conteudo" tabindex="-1">
${body}
</main>${bodyClose}</body>
</html>
`;
const dir = path.join('dist', ROUTE);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'index.html'), html);

// Links into the new page.
const NSK = 'dist/marcas/nsk/index.html';
if (fs.existsSync(NSK)) {
  const h = fs.readFileSync(NSK, 'utf8');
  const out = h.replace(/(<ul class="chip-row">[\s\S]*?)(<\/ul>)/, `$1<li><a class="chip-link" href="${ROUTE}">Rolamentos de precisão</a></li>$2`);
  if (out === h) throw Error('precisao.mjs: link na página da NSK não inserido');
  fs.writeFileSync(NSK, out);
}
const ROL = 'dist/produtos/rolamentos/index.html';
if (fs.existsSync(ROL)) {
  const h = fs.readFileSync(ROL, 'utf8');
  const out = h.replace(/(<section class="category-head wrap">[\s\S]*?<p class="lead">[\s\S]*?<\/p>)/, `$1\n    <p>Procura rolamentos para spindle ou fuso de esferas? Veja os <a href="${ROUTE}">rolamentos de precisão NSK</a>.</p>`);
  if (out === h) throw Error('precisao.mjs: link na linha de rolamentos não inserido');
  fs.writeFileSync(ROL, out);
}

// Sitemap (seo.mjs adds lastmod afterwards).
const SM = 'dist/sitemap.xml';
if (fs.existsSync(SM)) {
  const x = fs.readFileSync(SM, 'utf8');
  if (!x.includes(origin + ROUTE)) fs.writeFileSync(SM, x.replace(/\s*<\/urlset>\s*$/, `\n  <url><loc>${origin}${ROUTE}</loc></url>\n</urlset>\n`));
}
console.log('Página de rolamentos de precisão NSK gerada');
