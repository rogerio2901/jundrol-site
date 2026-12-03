import fs from 'node:fs';
let s=fs.readFileSync('build.mjs','utf8');
const a='<p class="hero-lead hero-lead-2">Atendimento especializado, identificação de componentes e alternativas entre fabricantes para atender às necessidades da sua operação.</p>';
if(s.split(a).length!==2)throw Error('Hero mobile anchor must be unique');
s=s.replace(a,a+'<p class="hero-mobile-intro">Rolamentos, transmissão e automação com atendimento especializado.</p>');
fs.writeFileSync('build.mjs',s);fs.appendFileSync('src/styles.css','\n'+fs.readFileSync('src/hero-mobile.css','utf8'));
