import fs from 'node:fs';

const file = 'build.mjs';
const source = fs.readFileSync(file, 'utf8');
const heading = '<h2 id="marcas-titulo">Marcas com que trabalhamos</h2>';
if (source.split(heading).length !== 2) throw new Error('Expected one brand section heading');
fs.writeFileSync(file, source.replace(heading, '<h2 id="marcas-titulo">DISTRIBUIDOR AUTORIZADO</h2>'));
