// local.mjs: completa os dados da empresa (schema LocalBusiness) e a frase principal da página inicial.
// Horário, redes sociais e área atendida conferidos com o Perfil da Empresa no Google em 04/12/2026.
// Roda depois do analytics.mjs e antes do seo.mjs.
import fs from 'node:fs';
import path from 'node:path';

const MAIS = {
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00', closes: '17:30'
  }],
  hasMap: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Jund-Rol Rolamentos, Rua Fortunato Mori, 502, Jundiaí - SP'),
  sameAs: ['https://www.instagram.com/jundrol/', 'https://br.linkedin.com/company/jundrol-rolamentos'],
  areaServed: [
    { '@type': 'City', name: 'Jundiaí' },
    { '@type': 'City', name: 'Campinas' },
    { '@type': 'State', name: 'São Paulo' },
    { '@type': 'Country', name: 'Brasil' }
  ]
};

const H1_ANTES = '<h1>Soluções industriais para manter sua empresa em movimento.</h1>';
const H1_DEPOIS = '<h1>Rolamentos e soluções industriais para manter sua empresa em movimento.</h1>';

let paginas = 0, h1 = false;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const h = fs.readFileSync(p, 'utf8');
    let out = h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (tag, json) => {
      let d;
      try { d = JSON.parse(json); } catch { return tag; }
      const lista = Array.isArray(d) ? d : [d];
      let mudou = false;
      for (const o of lista) if (o && o['@type'] === 'LocalBusiness') { Object.assign(o, MAIS); mudou = true; }
      return mudou ? `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>` : tag;
    });
    if (out !== h) paginas++;
    if (p === path.join('dist', 'index.html')) {
      if (!out.includes(H1_ANTES)) throw Error('local.mjs: frase principal da página inicial não encontrada');
      out = out.replace(H1_ANTES, H1_DEPOIS); h1 = true;
    }
    if (out !== h) fs.writeFileSync(p, out);
  }
})('dist');
if (!paginas || !h1) throw Error('local.mjs: dados da empresa não aplicados');
console.log('Dados locais da empresa em', paginas, 'páginas');
