const k = c => (c ? ` class="${c}"` : '');
const r1 = n => Math.round(n * 10) / 10;
const C = (x, y, r, c = 'f') => `<circle${k(c)} cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`;
const R = (x, y, w, h, c = 'f', rx = 0) => `<rect${k(c)} x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${rx}"` : ''}/>`;
const P = (d, c = 'f') => `<path${k(c)} d="${d}"/>`;
const L = (x1, y1, x2, y2, c = '') => `<path${c ? ` class="${c}"` : ''} d="M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}"/>`;
const E = (x, y, rx, ry, c = 'f') => `<ellipse${k(c)} cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}"/>`;
const T = (x, y, s, size = 13, c = 't') => `<text class="${c}" x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-size="${size}">${s}</text>`;
const range = n => [...Array(n).keys()];
const stadium = (x1, x2, cy, r) => `M${x1} ${cy - r}H${x2}A${r} ${r} 0 0 1 ${x2} ${cy + r}H${x1}A${r} ${r} 0 0 1 ${x1} ${cy - r}Z`;
function correia(o) {
const { sec, teeth = 'none', both = false, open = false, mat = 'f', cords = false, weld = false, pulleys = true } = o;
let s = '';
const x1 = 66, x2 = 150, cy = 92, R0 = 54, Ri = 44;
if (open) {
s += R(16, 78, 190, 16, mat, 2);
if (teeth !== 'none') for (let x = 22; x < 198; x += 12) s += toothDown(x, 94, teeth, mat);
s += R(8, 66, 24, 44, 'f2', 3) + R(190, 66, 24, 44, 'f2', 3);
s += C(20, 74, 3, 'w') + C(20, 102, 3, 'w') + C(202, 74, 3, 'w') + C(202, 102, 3, 'w');
if (cords) s += L(34, 86, 188, 86, 'a');
} else {
if (pulleys) s += C(x1, cy, Ri - 4, 'w') + C(x2, cy, Ri - 4, 'w') + C(x1, cy, 8, 'f2') + C(x2, cy, 8, 'f2');
s += `<path class="${mat}" fill-rule="evenodd" d="${stadium(x1, x2, cy, R0)}${stadium(x1, x2, cy, Ri)}"/>`;
if (teeth === 'cog') for (let x = x1 + 6; x < x2; x += 12) s += R(x, cy + Ri - 4, 5, 4, 'w') + R(x, cy - Ri, 5, 4, 'w');
else if (teeth !== 'none') {
for (let x = x1 + 4; x < x2 - 2; x += 12) { s += toothDown(x, cy - Ri, teeth, mat, -1) + toothDown(x, cy + Ri, teeth, mat, 1); }
if (both) for (let x = x1 + 4; x < x2 - 2; x += 12) { s += toothDown(x, cy - R0, teeth, mat, 1) + toothDown(x, cy + R0, teeth, mat, -1); }
}
if (cords) s += `<path class="a" d="${stadium(x1, x2, cy, (R0 + Ri) / 2)}"/>`;
if (weld) s += L(x1 + 40, cy - R0 - 2, x1 + 52, cy - Ri + 2, 'a');
}
s += R(222, 44, 72, 96, 'w', 8) + `<g transform="translate(258 92)">${sec}</g>`;
return s;
}
function toothDown(x, y, kind, mat, dir = 1) {
const h = 6 * dir;
if (kind === 'trap') return P(`M${x} ${y}l2 ${h}h4l2 ${-h}`, mat);
if (kind === 'round') return P(`M${x} ${y}a4 ${Math.abs(h) * 0.9} 0 0 ${dir > 0 ? 0 : 1} 8 0`, mat);
if (kind === 'flat') return P(`M${x} ${y}l1 ${h}h6l1 ${-h}`, mat);
if (kind === 'big') return P(`M${x - 1} ${y}a5 ${Math.abs(h) * 1.2} 0 0 ${dir > 0 ? 0 : 1} 10 0`, mat);
return '';
}
const vsec = (top, bot, h, extra = '', c = 'f') => P(`M${-top / 2} ${-h / 2}H${top / 2}L${bot / 2} ${h / 2}H${-bot / 2}Z`, c) + extra;
const cordsRow = (w, y, n = 5) => range(n).map(i => C(-w / 2 + (w / (n - 1)) * i, y, 2, 'd')).join('');
const SEC = {
classica: vsec(44, 22, 28, cordsRow(30, -6) + L(-22, -10, 22, -10)),
estreita: vsec(36, 12, 34, cordsRow(24, -8, 4)),
red: vsec(36, 12, 34, cordsRow(24, -8, 4), 'af'),
ld: vsec(48, 32, 20, cordsRow(36, -3, 6)),
cog: vsec(38, 14, 32, cordsRow(24, -9, 4) + L(-12, 8, 12, 8) + L(-9, 14, 9, 14)),
larga: vsec(62, 44, 18, cordsRow(46, -3, 7) + L(-24, 4, 24, 4)),
kb: P('M-30 -18H30V-12L22 14H12L4 -12H-4L-12 14H-22L-30 -12Z') + cordsRow(44, -14, 6),
kbx: P('M-30 -18H30V-12L22 14H12L4 -12H-4L-12 14H-22L-30 -12Z') + cordsRow(44, -14, 6) + L(-26, 4, -10, 4, 'a') + L(10, 4, 26, 4, 'a'),
dk: P('M-18 -16H18L26 0L18 16H-18L-26 0Z') + cordsRow(30, 0, 5),
rb: P('M-30 -12H30V2' + range(8).map(() => 'l-3.75 8l-3.75 -8').join('') + 'Z') + cordsRow(48, -6, 7),
pkr: P('M-26 -10H26V2' + range(6).map(() => 'l-4.33 10l-4.33 -10').join('') + 'Z') + cordsRow(40, -4, 6) + L(-26, -14, 26, -14, 'a'),
zr: R(-28, -12, 56, 10) + P('M-26 -2l3 10h8l3-10M-6 -2l3 10h8l3-10M14 -2l3 10h8l3-10') + cordsRow(48, -7, 7),
zrd: R(-28, -6, 56, 10) + P('M-26 4l3 9h8l3-9M-6 4l3 9h8l3-9M14 4l3 9h8l3-9M-26 -6l3 -9h8l3 9M-6 -6l3 -9h8l3 9M14 -6l3 -9h8l3 9') + cordsRow(48, -1, 7),
omega: R(-28, -12, 56, 10) + P('M-26 -2a7 10 0 0 0 14 0M-6 -2a7 10 0 0 0 14 0M14 -2a7 10 0 0 0 14 0') + cordsRow(48, -7, 7),
omegahp: R(-28, -12, 56, 10, 'af') + P('M-26 -2a7 10 0 0 0 14 0M-6 -2a7 10 0 0 0 14 0M14 -2a7 10 0 0 0 14 0', 'af') + cordsRow(48, -7, 7),
rainbow: R(-28, -12, 56, 10, 'f2') + P('M-26 -2a7 10 0 0 0 14 0M-6 -2a7 10 0 0 0 14 0M14 -2a7 10 0 0 0 14 0', 'f2') + L(-28, -12, 28, -12, 'a') + cordsRow(48, -7, 7),
htd: R(-28, -12, 56, 10) + P('M-27 -2a10 13 0 0 0 20 0M3 -2a10 13 0 0 0 20 0') + cordsRow(48, -7, 7),
std: R(-28, -12, 56, 10) + P('M-26 -2c0 9 14 9 14 0M-6 -2c0 9 14 9 14 0M14 -2c0 9 14 9 14 0') + L(-26, 4, -12, 4) + cordsRow(48, -7, 7),
pu: R(-28, -12, 56, 10, 'w') + P('M-26 -2l3 10h8l3-10M-6 -2l3 10h8l3-10M14 -2l3 10h8l3-10', 'w') + range(7).map(i => C(-24 + 8 * i, -7, 2, 'af')).join(''),
puflex: R(-28, -10, 56, 8, 'w') + P('M-26 -2l2 7h10l2-7M-6 -2l2 7h10l2-7M14 -2l2 7h10l2-7', 'w') + range(7).map(i => C(-24 + 8 * i, -6, 1.6, 'af')).join(''),
plana: R(-30, -6, 60, 12) + cordsRow(50, 0, 8),
redonda: C(0, 0, 18) + C(0, 0, 6, 'f2'),
revestida: vsec(44, 22, 28, L(-20, -14, 20, -14, 'a') + L(-11, 14, 11, 14, 'a') + cordsRow(30, -4)),
hexa: P('M-14 -20H14L24 0L14 20H-14L-24 0Z') + C(0, 0, 5, 'f2'),
dentada: R(-28, -14, 56, 10) + P('M-28 -4v6h56v-6') + range(7).map(i => L(-24 + 8 * i, -4, -24 + 8 * i, 2)).join(''),
oval: E(0, 0, 26, 14) + E(0, 0, 10, 5, 'f2'),
trapex: vsec(50, 28, 24, L(-24, -6, 24, -6) + L(-20, 2, 20, 2) + cordsRow(34, -9)),
fina: vsec(30, 12, 22, cordsRow(18, -5, 3)),
laminada: R(-30, -10, 60, 6, 'f2') + R(-30, -4, 60, 6) + R(-30, 2, 60, 6, 'f2'),
pino: vsec(40, 18, 30, range(3).map(i => L(-12 + 12 * i, -10, -12 + 12 * i, 10, 'a')).join(''))
};
const CORREIAS = {
'correias-trapezoidais': { sec: SEC.classica, label: 'Trapezoidal' },
'correias-cloropreno': { sec: SEC.zr, teeth: 'trap', label: 'Sincronizadora' },
'correias-poliuretano': { sec: SEC.pu, teeth: 'trap', mat: 'w', cords: true, label: 'Poliuretano' },
'correias-correias-sk': { sec: SEC.estreita, label: 'SK' },
'correias-correias-red-power-ii': { sec: SEC.red, mat: 'af', label: 'Red Power II' },
'correias-correias-vb-vb-lc': { sec: SEC.revestida, label: 'VB / VB-LC' },
'correias-correias-ld': { sec: SEC.ld, label: 'LD' },
'correias-correias-super-tx-m-s': { sec: SEC.cog, teeth: 'cog', label: 'Super TX M=S' },
'correias-correias-super-vx': { sec: SEC.larga, teeth: 'cog', label: 'Super VX' },
'correias-correias-kb': { sec: SEC.kb, label: 'KB' },
'correias-correias-kbx': { sec: SEC.kbx, teeth: 'cog', label: 'KBX' },
'correias-correias-pkr': { sec: SEC.pkr, label: 'PKR' },
'correias-correias-zr': { sec: SEC.zr, teeth: 'trap', label: 'ZR' },
'correias-correias-zr-d': { sec: SEC.zrd, teeth: 'trap', both: true, label: 'ZR D' },
'correias-correias-omega': { sec: SEC.omega, teeth: 'round', label: 'Omega' },
'correias-correias-omega-hp': { sec: SEC.omegahp, teeth: 'round', mat: 'af', label: 'Omega HP' },
'correias-correias-omega-rainbow': { sec: SEC.rainbow, teeth: 'round', mat: 'f2', label: 'Omega Rainbow' },
'correias-correias-htd': { sec: SEC.htd, teeth: 'big', label: 'HTD' },
'correias-correias-std': { sec: SEC.std, teeth: 'flat', label: 'STD' },
'correias-correias-zr-linear': { sec: SEC.zr, teeth: 'trap', open: true, label: 'ZR Linear' },
'correias-correias-htd-linear': { sec: SEC.htd, teeth: 'big', open: true, label: 'HTD Linear' },
'correias-correias-alpha': { sec: SEC.pu, teeth: 'trap', mat: 'w', cords: true, label: 'Alpha' },
'correias-correias-alphaflex': { sec: SEC.puflex, teeth: 'flat', mat: 'w', cords: true, weld: true, label: 'Alphaflex' },
'correias-correias-alphalinear': { sec: SEC.pu, teeth: 'trap', mat: 'w', open: true, cords: true, label: 'Alphalinear' },
'correias-correias-cp': { sec: SEC.trapex, label: 'CP' },
'correias-correias-para-aplicacoes-especificas': { sec: SEC.pino, teeth: 'cog', mat: 'f2', label: 'Aplicações específicas' },
'correias-correias-rb': { sec: SEC.rb, label: 'RB' },
'correias-correias-dk': { sec: SEC.dk, both: false, label: 'DK' },
'correias-correias-kk': { sec: SEC.hexa, mat: 'f2', label: 'KK' },
'correias-correias-rr': { sec: SEC.redonda, label: 'RR' },
'correias-correias-de': { sec: SEC.dentada, teeth: 'flat', both: true, mat: 'f2', label: 'DE' },
'correias-correias-fk': { sec: SEC.plana, label: 'FK' },
'correias-correias-lb': { sec: SEC.laminada, pulleys: false, label: 'LB' },
'correias-correias-rf': { sec: SEC.oval, mat: 'f2', label: 'RF' },
'correias-correias-cf': { sec: SEC.fina, teeth: 'cog', mat: 'f2', label: 'CF' },
'correias-correias-hf': { sec: SEC.laminada, mat: 'f2', label: 'HF' },
'correias-correias-wr': { sec: SEC.classica + L(-22, -14, 22, -14, 'a'), mat: 'f2', label: 'WR' }
};
const insert = (x, y, r, bore = 'round') => C(x, y, r, 'w') + C(x, y, r * 0.72, 'f2') + C(x, y, r * 0.52, 'w') +
(bore === 'square' ? R(x - r * 0.28, y - r * 0.28, r * 0.56, r * 0.56, 'd') : bore === 'hex' ? P(hex(x, y, r * 0.32), 'd') : C(x, y, r * 0.34, 'd'));
const hex = (x, y, r) => 'M' + range(6).map(i => `${r1(x + r * Math.cos(Math.PI / 3 * i))} ${r1(y + r * Math.sin(Math.PI / 3 * i))}`).join('L') + 'Z';
const nipple = (x, y) => R(x - 4, y - 10, 8, 10, 'f2') + C(x, y - 13, 4, 'f2');
function mancalApoio(o = {}) {
const { body = 'f', label, bore, cap = false, tall = 0, wide = 0 } = o;
const cx = 150, cy = 84 - tall;
let s = P(`M${70 - wide} 150H${230 + wide}V136H${200 + wide / 2}L${cx + 40} ${cy}H${cx - 40}L${100 - wide / 2} 136H${70 - wide}Z`, body) + C(cx, cy, 46, body);
s += R(78 - wide, 140, 18, 6, 'w', 3) + R(204 + wide, 140, 18, 6, 'w', 3);
s += insert(cx, cy, 36, bore) + nipple(cx, cy - 46);
if (cap) s += C(cx, cy, 30, 'f2') + C(cx, cy, 8, 'd');
return s;
}
function flange(shape, o = {}) {
const { label, bore, holes } = o;
const cx = 150, cy = 92;
let s = '';
if (shape === 'quadrada') s += R(88, 30, 124, 124, o.body || 'f', 18) + [[104, 46], [196, 46], [104, 138], [196, 138]].map(([x, y]) => C(x, y, 7, 'w')).join('');
if (shape === 'oval') s += P(`M70 92C70 70 100 64 118 60A50 50 0 0 1 182 60C200 64 230 70 230 92C230 114 200 120 182 124A50 50 0 0 1 118 124C100 120 70 114 70 92Z`, o.body || 'f') + C(86, 92, 7, 'w') + C(214, 92, 7, 'w');
if (shape === 'redonda') s += C(cx, cy, 66, o.body || 'f') + range(holes || 3).map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / (holes || 3); return C(cx + 54 * Math.cos(a), cy + 54 * Math.sin(a), 6, 'w'); }).join('');
if (shape === 'chapa') s += P(`M74 92C74 74 104 70 120 62A40 40 0 0 1 180 62C196 70 226 74 226 92C226 110 196 114 180 122A40 40 0 0 1 120 122C104 114 74 110 74 92Z`, 'w') + P(`M84 92C84 80 108 78 124 72A34 34 0 0 1 176 72C192 78 216 80 216 92C216 104 192 106 176 112A34 34 0 0 1 124 112C108 106 84 104 84 92Z`, 'f') + C(90, 92, 6, 'w') + C(210, 92, 6, 'w');
s += insert(cx, cy, shape === 'chapa' ? 30 : 38, bore) + (shape === 'chapa' ? '' : nipple(cx + 30, cy - 34));
return s;
}
function tensor() {
let s = R(50, 52, 200, 80, 'w', 6) + R(56, 70, 188, 44, 'f2', 4) + R(50, 52, 200, 14, 'f') + R(50, 118, 200, 14, 'f');
s += R(110, 46, 80, 92, 'f', 10) + insert(150, 92, 32) + nipple(150, 46);
s += R(190, 86, 70, 12, 'f2') + R(256, 80, 12, 24, 'f') + R(30, 80, 20, 24, 'f');
return s;
}
function cartucho() {
return P('M90 50H200A26 42 0 0 1 200 134H90Z', 'f2') + E(90, 92, 26, 42, 'f') + E(90, 92, 18, 30, 'w') + E(90, 92, 12, 20, 'f2') + E(90, 92, 7, 12, 'd') +
L(130, 50, 130, 134) + L(170, 50, 170, 134) + nipple(150, 50);
}
function caixa(o) {
const { bw = 200, bh = 16, h = 90, holes = 2, capBolts = 2, ribs = false, feet = 'flat', top = 'round', seal = 'lab', body = 'f' } = o;
const cx = 150, base = 154, cy = base - bh - h * 0.45;
const x0 = cx - bw / 2, x1 = cx + bw / 2;
let s = '';
s += R(18, cy - 10, 264, 20, 'w');
s += feet === 'step' ? P(`M${x0} ${base}V${base - bh}H${x0 + 28}V${base - bh - 8}H${x1 - 28}V${base - bh}H${x1}V${base}Z`, body) : R(x0, base - bh, bw, bh, body, 3);
const hw = h * 0.95;
s += top === 'round'
? P(`M${cx - hw} ${base - bh}V${cy}A${hw} ${h * 0.75} 0 0 1 ${cx + hw} ${cy}V${base - bh}Z`, body)
: P(`M${cx - hw} ${base - bh}V${cy - h * 0.25}L${cx - hw * 0.6} ${cy - h * 0.7}H${cx + hw * 0.6}L${cx + hw} ${cy - h * 0.25}V${base - bh}Z`, body);
s += L(cx - hw, cy, cx + hw, cy);
if (ribs) s += L(cx - hw * 0.6, base - bh, cx - hw * 0.4, cy + 6) + L(cx + hw * 0.6, base - bh, cx + hw * 0.4, cy + 6);
const bx = capBolts === 4 ? [-0.82, -0.62, 0.62, 0.82] : [-0.74, 0.74];
for (const k of bx) s += R(cx + hw * k - 5, cy - 16, 10, 32, 'w', 2) + R(cx + hw * k - 8, cy - 22, 16, 7, 'f2', 1);
const hx = holes === 4 ? [x0 + 12, x0 + 30, x1 - 30, x1 - 12] : [x0 + 16, x1 - 16];
for (const x of hx) s += R(x - 5, base - bh + 3, 10, bh - 6, 'w', 2);
s += C(cx, cy, 24, 'w') + (seal === 'lab' ? C(cx, cy, 18, 'f2') + C(cx, cy, 13, 'w') : C(cx, cy, 17, 'af')) + C(cx, cy, 10, 'd');
s += nipple(cx, cy - h * 0.75 + (top === 'round' ? 0 : 4));
return s;
}
const MANCAIS = {
'mancais-mancais-de-apoio': [mancalApoio(), 'UCP'],
'mancais-mancais-tipo-flange-quadrada': [flange('quadrada'), 'UCF'],
'mancais-mancais-tipo-flange-oval': [flange('oval'), 'UCFL'],
'mancais-mancais-tipo-flange-redonda': [flange('redonda', { holes: 3 }), 'UCFC'],
'mancais-mancais-tipo-tensor': [tensor(), 'UCT'],
'mancais-mancais-de-chapa': [flange('chapa'), 'PF'],
'mancais-mancais-tipo-cartucho': [cartucho(), 'UCC'],
'mancais-mancais-com-tampas': [mancalApoio({ cap: true }), 'Com tampa'],
'mancais-mancais-especiais': [mancalApoio({ tall: 14, wide: 14, body: 'f2' }), 'Especial'],
'mancais-mancais-em-inox': [mancalApoio({ body: 'w' }) + T(150, 147, 'INOX', 9, 'ta'), 'SUCP'],
'mancais-mancais-especiais-para-uso-alimenticio': [flange('quadrada', { body: 'w' }) + C(150, 92, 30, 'f2') + C(150, 92, 8, 'd'), 'Alimentício'],
'mancais-mancais-especiais-para-uso-agricola': [flange('redonda', { holes: 4, bore: 'square' }), 'Agrícola'],
'mancais-mancais-caixa-snhl': [caixa({ bw: 210, h: 92, holes: 2, capBolts: 2 }), 'SNHL'],
'mancais-mancais-caixa-sbm-sbp-sbpc': [caixa({ bw: 180, h: 80, holes: 2, capBolts: 2, top: 'flat', ribs: true }), 'SBM / SBP / SBPC'],
'mancais-mancais-caixa-sofn': [caixa({ bw: 240, h: 96, holes: 4, capBolts: 4, feet: 'step' }), 'SOFN'],
'mancais-mancais-caixa-tvn': [caixa({ bw: 190, h: 84, holes: 2, capBolts: 2, top: 'flat', seal: 'v' }), 'TVN'],
'mancais-mancais-caixa-f': [caixa({ bw: 170, h: 74, holes: 2, capBolts: 2, ribs: true, feet: 'step' }), 'F'],
'mancais-mancais-caixa-sna': [caixa({ bw: 214, h: 88, holes: 2, capBolts: 2, seal: 'v' }), 'SNA'],
'mancais-mancais-caixa-bnd': [caixa({ bw: 230, h: 90, holes: 4, capBolts: 2, top: 'flat' }), 'BND'],
'mancais-mancais-caixa-sai': [caixa({ bw: 220, h: 100, holes: 4, capBolts: 4, ribs: true }), 'SAI'],
'mancais-mancais-caixa-hmi-hmh-hpi-hph': [caixa({ bw: 200, h: 96, holes: 2, capBolts: 4, top: 'flat', feet: 'step' }), 'HMI / HMH / HPI / HPH'],
'mancais-mancais-caixa-hfr': [caixa({ bw: 186, h: 98, holes: 2, capBolts: 2, ribs: true, seal: 'v' }), 'HFR'],
'mancais-mancais-caixa-stm': [caixa({ bw: 196, h: 76, holes: 4, capBolts: 2, feet: 'step', seal: 'v' }), 'STM'],
'mancais-mancais-caixa-snl': [caixa({ bw: 216, h: 86, holes: 2, capBolts: 2, ribs: true }), 'SNL'],
'mancais-mancais-caixa-pdn': [caixa({ bw: 236, h: 82, holes: 4, capBolts: 4, top: 'flat', ribs: true }), 'PDN'],
'mancais-mancais-caixa-saf': [caixa({ bw: 226, h: 104, holes: 4, capBolts: 4, top: 'flat', seal: 'v' }), 'SAF'],
'mancais-mancais-caixa-sn-sd': [caixa({ bw: 204, h: 88, holes: 2, capBolts: 2, feet: 'step', body: 'f2' }), 'SN / SD'],
'mancais-mancais-caixa-bspa': [caixa({ bw: 178, h: 92, holes: 2, capBolts: 4, ribs: true, body: 'f2' }), 'BSPA']
};
const shafts = (gap = 0) => R(14, 82, 80 - gap, 20, 'w') + R(206 + gap, 82, 80 - gap, 20, 'w');
const hub = (x, w, h, c = 'f', rx = 4) => R(x, 92 - h / 2, w, h, c, rx);
const ACOP = {
'acoplamento-elastico': () => [shafts() + hub(80, 56, 76) + hub(164, 56, 76) + P('M136 54V130M164 54V130') + range(4).map(i => R(136, 58 + i * 18, 28, 12, i % 2 ? 'af' : 'f2', 2)).join(''), 'Garras + estrela'],
'acoplamento-fole': () => [shafts() + hub(70, 40, 60) + hub(190, 40, 60) + P('M110 70' + range(8).map((_, i) => `L${115 + i * 10} ${i % 2 ? 70 : 62}`).join('') + 'L190 70V114' + range(8).map((_, i) => `L${185 - i * 10} ${i % 2 ? 114 : 122}`).join('') + 'L110 114Z') + R(84, 62, 8, 8, 'd') + R(204, 62, 8, 8, 'd'), 'Fole metálico'],
'acoplamentos-acoplamentos-ktr-bowex-fle-pa': () => [shafts() + hub(78, 50, 64) + R(128, 46, 14, 92, 'f2', 3) + hub(160, 50, 64) + R(142, 56, 18, 72, 'w', 4) + range(5).map(i => L(146, 62 + i * 14, 156, 62 + i * 14)).join('') + C(135, 54, 3, 'w') + C(135, 130, 3, 'w'), 'Bowex FLE-PA'],
'acoplamentos-acoplamentos-gummi-flexivel': () => [shafts() + R(84, 40, 18, 104) + R(198, 40, 18, 104) + R(102, 56, 96, 72, 'f2', 30) + C(93, 52, 3, 'w') + C(93, 132, 3, 'w') + C(207, 52, 3, 'w') + C(207, 132, 3, 'w'), 'Gummi'],
'acoplamentos-acoplamentos-gummi-flexivel-para-baixa-rotacao': () => [shafts() + R(80, 30, 16, 124) + R(204, 30, 16, 124) + R(96, 40, 108, 104, 'f2', 46) + E(150, 92, 22, 30, 'w'), 'Gummi baixa rotação'],
'acoplamentos-acoplamentos-elastico-flexivel': () => [shafts() + R(84, 42, 30, 100) + R(186, 42, 30, 100) + range(3).map(i => R(114, 54 + i * 32, 72, 12, 'f2', 6)).join('') + range(3).map(i => R(118, 52 + i * 32, 18, 16, 'af', 4)).join(''), 'Pinos + buchas'],
'acoplamentos-acoplamentos-elastico-de-lamina': () => [shafts() + hub(80, 50, 70) + hub(170, 50, 70) + R(130, 40, 40, 104, 'f2', 3) + range(5).map(i => L(134 + i * 8, 44, 134 + i * 8, 140)).join('') + C(150, 52, 4, 'd') + C(150, 132, 4, 'd'), 'Lâminas'],
'acoplamentos-acoplamentos-elastico-de-borracha': () => [shafts() + hub(70, 46, 64) + hub(184, 46, 64) + P('M116 60C130 30 170 30 184 60V124C170 154 130 154 116 124Z', 'd') + P('M124 70C136 50 164 50 176 70V114C164 134 136 134 124 114Z', 'f2'), 'Borracha'],
'acoplamentos-acoplamentos-de-grade-modelo-m': () => [shafts() + hub(80, 66, 70) + hub(154, 66, 70) + P('M96 56' + range(10).map((_, i) => `V${i % 2 ? 56 : 44}h11`).join(''), 'a') + R(92, 50, 116, 4, 'f2'), 'Grade M'],
'acoplamentos-acoplamentos-de-grade-modelo-tm': () => [shafts() + R(84, 36, 132, 112, 'f2', 12) + L(84, 92, 216, 92) + range(4).map(i => C(102 + i * 32, 92, 4, 'd')).join('') + P('M112 54' + range(6).map((_, i) => `V${i % 2 ? 54 : 44}h12`).join(''), 'a'), 'Grade TM'],
'acoplamentos-acoplamentos-modelo-e': () => [shafts() + hub(78, 58, 66) + hub(164, 58, 66) + P('M136 62l7 6l-7 6l7 6l-7 6l7 6l-7 6l7 6l-7 6l7 6l-7 6', 'a') + R(140, 56, 20, 72, 'f2', 6), 'Modelo E'],
'acoplamentos-acoplamentos-modelo-d': () => [shafts() + hub(84, 40, 56) + hub(176, 40, 56) + R(112, 40, 76, 104, 'f2', 6) + range(6).map(i => C(126 + i * 10, 52, 4, 'w') + C(126 + i * 10, 132, 4, 'w')).join(''), 'Modelo D (corrente)'],
'acoplamentos-acoplamentos-cruzeta-modelo-e': () => [R(14, 82, 70, 20, 'w') + R(216, 82, 70, 20, 'w') + R(84, 72, 40, 40) + R(176, 72, 40, 40) + P('M124 64H140V120H124M176 64H160V120H176', 'f2') + P('M140 82h20v20h-20z', 'd') + C(132, 92, 6, 'w') + C(168, 92, 6, 'w'), 'Cruzeta'],
'acoplamentos-acoplamentos-helicoidal-modelo-wa': () => [shafts() + R(90, 58, 120, 68, 'f', 8) + range(7).map(i => P(`M${116 + i * 10} 58c-6 20 6 48 0 68`, 'w')).join('') + R(98, 52, 8, 8, 'd') + R(194, 52, 8, 8, 'd'), 'Helicoidal WA'],
'acoplamentos-acoplamentos-modelo-ap': () => [shafts() + R(88, 36, 24, 112) + R(188, 36, 24, 112) + R(112, 64, 76, 56, 'f2', 6) + range(4).map(i => C(100, 50 + i * 28, 4, 'd') + C(200, 50 + i * 28, 4, 'd')).join(''), 'Modelo AP'],
'acoplamentos-acoplamentos-de-pneu': () => [shafts() + R(86, 44, 20, 96) + R(194, 44, 20, 96) + P('M106 58C130 22 170 22 194 58V126C170 162 130 162 106 126Z', 'd') + P('M114 64C134 38 166 38 186 64V120C166 146 134 146 114 120Z', 'w'), 'Pneu'],
'acoplamentos-acoplamentos-gr': () => [shafts() + hub(84, 56, 62) + hub(160, 56, 62) + R(132, 50, 36, 84, 'f2', 10) + range(5).map(i => R(136, 56 + i * 15, 28, 8, 'af', 4)).join(''), 'GR'],
'acoplamentos-acoplamentos-mecanicos': () => [shafts() + hub(76, 30, 60) + hub(194, 30, 60) + R(98, 42, 104, 100, 'f2', 6) + L(150, 42, 150, 142) + range(8).map(i => L(104 + i * 12, 42, 104 + i * 12, 50)).join('') + range(4).map(i => C(122 + i * 18, 136, 3, 'd')).join(''), 'Engrenagem'],
'acoplamentos-acoplamentos-de-eixo': () => [R(14, 82, 120, 20, 'w') + R(166, 82, 120, 20, 'w') + R(100, 62, 100, 60, 'f', 6) + C(124, 70, 4, 'd') + C(176, 70, 4, 'd') + L(150, 62, 150, 122, 'a'), 'Luva rígida'],
'acoplamentos-acoplamentos-industriais': () => [shafts() + R(84, 38, 34, 108) + R(182, 38, 34, 108) + R(118, 38, 64, 108, 'f2', 4) + range(3).map(i => R(112, 52 + i * 34, 76, 8, 'd', 2)).join(''), 'Industrial'],
'acoplamentos-acoplamentos-bipartido': () => [R(14, 82, 272, 20, 'w') + R(84, 52, 132, 80, 'f', 6) + L(84, 92, 216, 92) + range(4).map(i => R(98 + i * 30, 46, 12, 92, 'f2', 2)).join(''), 'Bipartido'],
'acoplamentos-acoplamentos-de-precisao': () => [R(30, 84, 90, 16, 'w') + R(180, 84, 90, 16, 'w') + R(110, 62, 30, 60) + R(160, 62, 30, 60) + R(140, 66, 20, 52, 'af', 3) + L(118, 62, 118, 122) + L(182, 62, 182, 122) + R(112, 54, 8, 8, 'd') + R(180, 54, 8, 8, 'd'), 'Oldham de precisão'],
'acoplamentos-acoplamentos-hidraulico': () => [R(14, 82, 60, 20, 'w') + R(238, 82, 48, 20, 'w') + P('M74 70H90C100 26 200 26 214 56V128C200 158 100 158 90 114H74Z', 'f') + P('M150 34V150', '') + range(5).map(i => L(110 + i * 8, 46, 110 + i * 8, 138)).join('') + R(214, 70, 24, 44, 'f2', 4) + C(196, 52, 5, 'd'), 'Hidráulico']
};
function rolFront(cx, cy, R0, ri, kind = 'ball', bore = 'round') {
let s = C(cx, cy, R0, 'f') + C(cx, cy, R0 * 0.8, 'w');
const n = kind === 'needle' ? 22 : 10;
const rr = (R0 * 0.8 - ri) / 2;
if (kind !== 'none') for (const i of range(n)) { const a = 2 * Math.PI * i / n; const rm = (R0 * 0.8 + ri) / 2; s += kind === 'needle' ? C(cx + rm * Math.cos(a), cy + rm * Math.sin(a), rr * 0.55, 'f2') : C(cx + rm * Math.cos(a), cy + rm * Math.sin(a), rr * 0.8, 'f2'); }
s += C(cx, cy, ri, 'f') + (bore === 'hex' ? P(hex(cx, cy, ri * 0.7), 'w') : C(cx, cy, ri * 0.72, 'w'));
return s;
}
function rolSection(x, y, w, h, o = {}) {
const { kind = 'needle', flangeO = false, sph = false, inner = true } = o;
let s = '';
s += R(x, y, w, 10, 'f') + R(x, y + h - 10, w, 10, 'f');
if (flangeO) s += R(x - 2, y - 8, 8, 18, 'f') + R(x - 2, y + h - 10, 8, 18, 'f');
if (sph) s += P(`M${x} ${y + 10}Q${x + w / 2} ${y + 2} ${x + w} ${y + 10}`, 'a') + P(`M${x} ${y + h - 10}Q${x + w / 2} ${y + h - 2} ${x + w} ${y + h - 10}`, 'a');
if (kind === 'needle') s += R(x + 4, y + 12, w - 8, 6, 'f2', 3) + R(x + 4, y + h - 18, w - 8, 6, 'f2', 3);
else s += C(x + w / 2, y + 16, 6, 'f2') + C(x + w / 2, y + h - 16, 6, 'f2');
if (inner) s += R(x + 2, y + 20, w - 4, 6, 'w');
return s;
}
const ROL = {
'rolamentos-agulhas': () => [rolFront(100, 92, 62, 44, 'needle') + rolSection(200, 34, 70, 116), 'Agulhas'],
'rolamentos-rolamentos-de-agulha-com-borda': () => [rolFront(100, 92, 62, 42, 'needle') + C(100, 92, 68, '') + rolSection(206, 34, 60, 116, { flangeO: true }), 'Agulha com borda'],
'rolamentos-rolamentos-de-agulha-autoalinhaveis': () => [rolFront(100, 92, 62, 42, 'needle') + C(100, 92, 70, 'a') + rolSection(200, 34, 70, 116, { sph: true }), 'Agulha autoalinhável'],
'rolamentos-rolamentos-de-agulha-x-life': () => [rolFront(100, 92, 62, 40, 'needle') + rolSection(200, 34, 70, 116) + T(235, 98, 'X-life', 12, 'ta'), 'X-Life'],
'rolamentos-buchas-livres': () => [P('M80 50H200A20 42 0 0 1 200 134H80Z', 'f2') + E(80, 92, 20, 42) + E(80, 92, 14, 30, 'w') + range(3).map(i => L(110 + i * 30, 50, 110 + i * 30, 134, 'w')).join(''), 'Bucha livre'],
'rolamentos-terminais-rotulares': () => [C(96, 92, 50) + C(96, 92, 32, 'f2') + C(96, 92, 14, 'w') + R(140, 76, 50, 32) + R(190, 80, 96, 24, 'w') + range(12).map(i => L(196 + i * 7, 80, 192 + i * 7, 104)).join('') + nipple(96, 42), 'Terminal rotular'],
'rolamentos-rolamentos-com-fixacao-por-colar': () => [rolFront(96, 92, 58, 34) + R(180, 52, 40, 80, 'f') + R(220, 64, 30, 56, 'f2', 6) + R(232, 50, 8, 18, 'd') + R(250, 82, 40, 20, 'w'), 'Colar excêntrico'],
'rolamentos-rolamentos-com-fixacao-por-colar-concentrico': () => [rolFront(96, 92, 58, 34) + R(180, 52, 40, 80, 'f') + R(220, 60, 26, 64, 'f2', 4) + R(228, 48, 8, 14, 'd') + R(228, 122, 8, 14, 'd') + R(246, 82, 44, 20, 'w'), 'Colar concêntrico'],
'rolamentos-rolamentos-com-fixacao-por-interferencia': () => [rolFront(96, 92, 58, 32) + R(182, 52, 46, 80, 'f') + R(176, 74, 58, 36, 'f2') + R(234, 82, 56, 20, 'w') + L(176, 74, 234, 74, 'a'), 'Interferência'],
'rolamentos-rolamentos-com-fixacao-por-bucha-conica': () => [rolFront(96, 92, 58, 34) + R(176, 52, 40, 80, 'f') + P('M216 72L250 76V108L216 112Z', 'f2') + R(250, 66, 16, 52, 'f', 3) + R(266, 82, 26, 20, 'w'), 'Bucha cônica'],
'rolamentos-rolamentos-inox-100-aco-inox': () => [rolFront(100, 92, 64, 32, 'ball') + rolSection(200, 34, 50, 116, { kind: 'ball' }) + T(225, 98, 'INOX', 12, 'ta'), 'Inox'],
'rolamentos-rolamentos-alta-temperatura': () => [rolFront(100, 92, 64, 32, 'ball') + range(3).map(i => P(`M${200 + i * 26} 150c-10-14 10-24 0-38s10-24 0-38s10-24 0-38`, 'a')).join(''), 'Alta temperatura'],
'rolamentos-rolamentos-sextavados': () => [rolFront(100, 92, 64, 34, 'ball', 'hex') + P(hex(240, 92, 30), 'f2') + R(270, 82, 22, 20, 'w'), 'Furo sextavado'],
'rolamentos-rolamentos-capa-de-borracha': () => [C(110, 92, 74, 'd') + C(110, 92, 64, 'f2') + rolFront(110, 92, 54, 26, 'ball') + R(204, 44, 40, 96, 'd', 16) + R(212, 60, 24, 64, 'f'), 'Capa de borracha'],
'rolamentos-automotivos-rolamentos-para-as-mais-diversas-aplicacoes-automotivas': () => [C(100, 92, 70) + range(5).map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return C(100 + 52 * Math.cos(a), 92 + 52 * Math.sin(a), 7, 'd'); }).join('') + C(100, 92, 34, 'f2') + C(100, 92, 16, 'w') + R(190, 30, 16, 124, 'f') + R(206, 52, 54, 80, 'f2', 6) + R(260, 66, 28, 52, 'f', 4) + range(2).map(i => R(178, 46 + i * 80, 12, 12, 'd')).join(''), 'Cubo de roda']
};
const ball = (x, y, r, c = 'f') => C(x, y, r, c) + P(`M${r1(x - r * 0.5)} ${r1(y - r * 0.15)}a${r1(r * 0.5)} ${r1(r * 0.5)} 0 0 1 ${r1(r * 0.4)} ${r1(-r * 0.38)}`, 'w0');
const esferas = (c, sizes) => { let s = ''; const pos = [[90, 110], [150, 96], [210, 112], [120, 62], [182, 58], [250, 76], [60, 70]]; sizes.forEach((r, i) => { s += ball(pos[i][0], pos[i][1], r, c); }); return s; };
const OUTROS = {
'esferas-e-roletes-esferas-de-aco': () => [esferas('f', [34, 40, 30, 22, 26]), 'Aço'],
'esferas-e-roletes-esferas-de-aco-cromo-aisi': () => [esferas('f2', [36, 30, 34, 26, 20, 16]), 'Aço cromo AISI 52100'],
'esferas-e-roletes-esferas-de-aco-inox-300-400': () => [esferas('w', [32, 38, 28, 24, 22, 18, 14]), 'Inox 300 / 400'],
'esferas-e-roletes-esferas-de-aco-carbono': () => [esferas('f2', [28, 44, 24, 30, 18]), 'Aço carbono'],
'esferas-e-roletes-esferas-de-ceramica': () => [esferas('d', [30, 36, 26, 22, 24]), 'Cerâmica'],
'esferas-e-roletes-esferas-de-metal-duro': () => [esferas('f2', [22, 26, 20, 16, 18, 14, 12]) + R(30, 140, 260, 4, 'f2'), 'Metal duro'],
'esferas-e-roletes-esferas-transferidoras': () => [R(70, 112, 160, 14, 'f', 3) + P('M100 112V84A50 30 0 0 1 200 84V112Z', 'f2') + ball(150, 72, 34, 'w') + R(140, 126, 20, 26, 'f2') + C(84, 119, 3, 'd') + C(216, 119, 3, 'd'), 'Esfera transferidora'],
'esferas-e-roletes-roletes-cilindricos': () => [range(5).map(i => { const x = 50 + i * 48, w = 38, h = 70 - i * 6; return R(x, 92 - h / 2, w, h, i % 2 ? 'f2' : 'f', 4) + E(x + w, 92, 6, h / 2, 'w'); }).join(''), 'Roletes cilíndricos'],
'buchas-bucha-de-fixacao-h-he-ha-hs': () => [P('M40 70L200 62V122L40 114Z', 'f') + L(40, 92, 200, 92, 'w') + R(200, 54, 18, 76, 'f2', 2) + R(218, 48, 30, 88, 'f', 4) + range(4).map(i => R(222, 54 + i * 21, 22, 8, 'w')).join('') + R(14, 82, 26, 20, 'w'), 'H / HE / HA / HS'],
'buchas-bucha-de-desmontagem-ah-ahx': () => [P('M60 62L220 70V114L60 122Z', 'f') + range(18).map(i => L(224 + i * 3, 74, 224 + i * 3, 110)).join('') + R(220, 74, 56, 36, 'f2') + L(60, 92, 220, 92, 'w'), 'AH / AHX'],
'buchas-bucha-hidraulica-de-fixacao-oh-ohe-oha-ohs': () => [P('M40 70L200 62V122L40 114Z', 'f') + R(200, 54, 18, 76, 'f2', 2) + R(218, 48, 30, 88, 'f', 4) + P('M90 66V44h40', 'a') + R(130, 36, 20, 16, 'af', 3) + R(14, 82, 26, 20, 'w'), 'OH / OHE / OHA / OHS'],
'buchas-bucha-de-desmontagem-hidraulica-aoh-aohx': () => [P('M60 62L220 70V114L60 122Z', 'f') + R(220, 74, 56, 36, 'f2') + range(18).map(i => L(224 + i * 3, 74, 224 + i * 3, 110)).join('') + P('M150 66V40h40', 'a') + R(190, 32, 20, 16, 'af', 3), 'AOH / AOHX'],
'buchas-porcas-de-fixacao-hm-hml-hmll-km-kmfe-kml-kmp': () => [C(110, 92, 64) + C(110, 92, 40, 'w') + range(8).map(i => { const a = i * Math.PI / 4; return P(`M${r1(110 + 64 * Math.cos(a - 0.12))} ${r1(92 + 64 * Math.sin(a - 0.12))}L${r1(110 + 54 * Math.cos(a - 0.12))} ${r1(92 + 54 * Math.sin(a - 0.12))}L${r1(110 + 54 * Math.cos(a + 0.12))} ${r1(92 + 54 * Math.sin(a + 0.12))}L${r1(110 + 64 * Math.cos(a + 0.12))} ${r1(92 + 64 * Math.sin(a + 0.12))}`, 'w'); }).join('') + range(10).map(i => C(110 + 36 * Math.cos(i * Math.PI / 5), 92 + 36 * Math.sin(i * Math.PI / 5), 1.5, 'd')).join('') + R(210, 50, 30, 84, 'f') + range(4).map(i => R(210, 56 + i * 22, 30, 8, 'w')).join(''), 'HM / KM / KML / KMP'],
'buchas-porcas-de-precisao-kmt-kmta': () => [C(110, 92, 64) + C(110, 92, 40, 'w') + range(4).map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return R(110 + 52 * Math.cos(a) - 6, 92 + 52 * Math.sin(a) - 6, 12, 12, 'f2', 2); }).join('') + range(3).map(i => { const a = i * 2 * Math.PI / 3; return C(110 + 48 * Math.cos(a), 92 + 48 * Math.sin(a), 5, 'd'); }).join('') + R(210, 50, 40, 84, 'f') + R(218, 40, 10, 14, 'd'), 'KMT / KMTA'],
'buchas-arruelas-e-travas-mb-mbl': () => [C(110, 92, 62) + C(110, 92, 40, 'w') + R(104, 40, 12, 16, 'w') + range(12).map(i => { const a = i * Math.PI / 6; return R(110 + 66 * Math.cos(a) - 5, 92 + 66 * Math.sin(a) - 5, 10, 10, 'f'); }).join('') + R(210, 60, 60, 8, 'f') + R(240, 40, 8, 28, 'f2'), 'MB / MBL'],
'buchas-chaves-de-gancho-hn': () => [P('M60 150L170 60', '') + R(40, 140, 30, 14, 'f2', 6) + P('M60 160L180 54', 'f') + P('M150 50A50 50 0 1 1 230 120L210 106A26 26 0 1 0 168 66Z', 'f') + R(204, 104, 16, 12, 'd', 2), 'HN'],
'retentores': () => [C(100, 92, 64) + C(100, 92, 52, 'w') + C(100, 92, 46, 'f2') + C(100, 92, 36, 'w') + C(100, 92, 41, 'a') + P('M210 40H270V60H250L236 120L226 130L218 124L228 60H210Z', 'f') + P('M230 64H248V76H230Z', 'd') + C(238, 106, 5, 'a'), 'Retentor'],
'aneis': () => [C(90, 92, 52, 'd') + C(90, 92, 40, 'w') + C(200, 76, 34, 'd') + C(200, 76, 26, 'w') + C(232, 136, 20, 'd') + C(232, 136, 14, 'w') + C(160, 150, 12, 'd') + C(160, 150, 8, 'w'), 'O-rings'],
'gaxetas': () => [range(4).map(i => R(40 + i * 18, 40, 16, 104, i % 2 ? 'f' : 'f2', 3)).join('') + range(8).map(i => P(`M${40} ${48 + i * 12}l72 6`, '')).join('') + R(150, 70, 140, 44, 'f', 6) + range(10).map(i => P(`M${156 + i * 13} 70l10 44`, '')).join(''), 'Gaxeta trançada'],
'raspadores': () => [P('M60 40H140V60H120L100 136H86L96 60H60Z', 'f') + P('M104 40H140V84H120Z', 'd') + C(220, 92, 56) + C(220, 92, 40, 'w') + C(220, 92, 46, 'a'), 'Raspador'],
'selos-mecanicos': () => [R(14, 82, 272, 20, 'w') + R(60, 52, 30, 80, 'f') + P('M90 66' + range(6).map((_, i) => `L${96 + i * 10} ${i % 2 ? 66 : 118}`).join(''), 'a') + R(150, 56, 24, 72, 'f2', 3) + R(174, 56, 12, 72, 'd') + R(186, 50, 30, 84, 'f', 3), 'Selo mecânico'],
'vedacoes-especiais': () => [P('M30 60H80V80L60 120H30Z', 'f') + P('M110 60H170V76H150V124H130V76H110Z', 'f2') + P('M200 70Q230 40 260 70T290 110L260 124Q230 96 200 124Z', 'f') + C(70, 150, 10, 'd'), 'Perfis especiais'],
'vedacoes-cordao': () => [range(5).map(i => E(150, 92 + (i - 2) * 8, 110 - i * 14, 40 - i * 4, '')).join('') + E(150, 92, 30, 10, 'w') + C(62, 150, 10, 'd') + R(62, 140, 200, 20, 'd', 10), 'Cordão'],
'vedacoes-arruelas': () => [C(90, 92, 56) + C(90, 92, 26, 'w') + C(200, 74, 40, 'f2') + C(200, 74, 18, 'w') + C(250, 142, 26) + C(250, 142, 12, 'w') + C(160, 150, 18, 'f2') + C(160, 150, 8, 'w'), 'Arruelas de vedação'],
'adesivos-e-travas-quimicas-adesivo-instantaneo': () => [P('M120 150V80Q120 66 140 62H160Q180 66 180 80V150Z', 'w') + R(132, 92, 36, 40, 'af', 2) + P('M140 62L146 26H154L160 62Z', 'f2') + E(150, 150, 30, 4), 'Adesivo instantâneo'],
'adesivos-e-travas-quimicas-silicone': () => [R(40, 70, 170, 44, 'w', 6) + R(70, 74, 100, 36, 'f') + P('M210 80L270 88V96L210 104Z', 'f2') + R(20, 76, 20, 32, 'f2', 3), 'Silicone'],
'adesivos-e-travas-quimicas-vedadores-liquidos': () => [P('M50 72H210L230 82V102L210 112H50Z', 'f') + R(70, 76, 100, 32, 'w') + R(230, 86, 40, 12, 'f2') + P('M30 72V112H50V72Z', 'f2') + range(5).map(i => L(36 + i * 3, 74, 36 + i * 3, 110)).join(''), 'Vedador líquido'],
'adesivos-e-travas-quimicas-travas-e-fixadores-anaerobicos': () => [P('M80 150V86Q80 70 100 66H120Q140 70 140 86V150Z', 'af') + R(90, 96, 40, 34, 'w') + P('M104 66L108 36H112L116 66Z', 'f2') + R(190, 48, 30, 24, 'f2', 2) + R(198, 72, 14, 80, 'f') + range(9).map(i => L(198, 80 + i * 8, 212, 76 + i * 8)).join('') + R(196, 96, 18, 30, 'a'), 'Trava química'],
'adesivos-e-travas-quimicas-adesivos-de-borracha': () => [R(90, 70, 120, 80, 'f') + E(150, 70, 60, 12, 'f2') + R(140, 40, 20, 26, 'd', 2) + R(110, 92, 80, 34, 'w'), 'Cola de contato'],
'adesivos-e-travas-quimicas-lacres-para-pequenos-parafusos': () => [R(60, 60, 50, 90, 'af', 6) + R(70, 40, 30, 20, 'f2', 2) + R(70, 86, 30, 34, 'w') + C(210, 92, 42) + C(210, 92, 16, 'f2') + C(210, 92, 9, 'af') + P('M198 92h24M210 80v24', ''), 'Lacre']
};
const PACK = {
balde: (lb, c) => P('M90 56H210L200 160H100Z', 'f') + E(150, 56, 60, 8, 'f2') + P('M96 70Q150 20 204 70', '') + R(108, 92, 84, 40, c, 4) + lb(150, 117),
tambor: (lb, c) => R(100, 34, 100, 130, 'f', 6) + L(100, 64, 200, 64) + L(100, 134, 200, 134) + R(110, 80, 80, 40, c, 3) + lb(150, 105) + C(176, 44, 5, 'd'),
galao: (lb, c) => P('M90 60H180L210 76V160H90Z', 'f') + P('M180 60V40H200V60', 'f2') + P('M110 60V42H150V60', '') + R(104, 96, 92, 40, c, 4) + lb(150, 121),
aerosol: (lb, c) => R(116, 50, 68, 112, 'f', 10) + P('M120 50Q150 28 180 50', 'f2') + R(144, 22, 12, 12, 'd', 2) + R(120, 84, 60, 50, c, 3) + lb(150, 113, 8),
frasco: (lb, c) => P('M112 160V82Q112 64 134 60V44H166V60Q188 64 188 82V160Z', 'f') + R(130, 30, 40, 16, 'f2', 3) + R(118, 96, 64, 44, c, 3) + lb(150, 122, 10),
bisnaga: (lb, c) => P('M60 74L210 64V120L60 110Z', 'f') + R(210, 78, 24, 28, 'f2', 3) + P('M60 74L46 92L60 110', '') + R(86, 76, 100, 30, c, 3) + lb(136, 96, 10),
cartucho: (lb, c) => R(40, 66, 180, 52, 'f', 8) + R(220, 78, 50, 28, 'f2', 3) + R(60, 74, 120, 36, c, 3) + lb(120, 96, 10),
borrifador: (lb, c) => P('M112 160V92Q112 78 128 74V62H172V74Q188 78 188 92V160Z', 'f') + P('M136 62V34H190L196 46H170V62', 'f2') + R(118, 104, 64, 40, c, 3) + lb(150, 128, 10),
marcador: (lb, c) => R(60, 76, 160, 32, 'f', 6) + P('M220 80L262 88V96L220 104Z', 'f2') + R(256, 88, 14, 8, 'af') + R(30, 78, 30, 28, 'f2', 6) + R(80, 82, 120, 20, c, 2) + lb(140, 96, 9),
pote: (lb, c) => R(96, 74, 108, 84, 'f', 8) + R(90, 58, 120, 18, 'f2', 4) + R(110, 96, 80, 40, c, 4) + lb(150, 121),
bombona: (lb, c) => P('M80 64H220V158H80Z', 'f') + R(184, 42, 24, 22, 'f2', 3) + R(96, 46, 50, 12, '', 4) + R(96, 88, 108, 44, c, 4) + lb(150, 115),
lata: (lb, c) => R(104, 52, 92, 108, 'f', 4) + E(150, 52, 46, 7, 'f2') + R(140, 34, 20, 14, 'd', 2) + R(110, 80, 80, 46, c, 3) + lb(150, 108, 10)
};
const LUB = {
'graxas-rolamentos': ['cartucho', 'Graxa', 'w'],
'oleos-compressores': ['tambor', 'Compressor', 'w'],
'oleos-redutores': ['bombona', 'Redutor', 'w'],
'fluido-corte': ['galao', 'Corte', 'w'],
'manutencao': ['aerosol', 'Manutenção', 'w'],
'lubrificantes-lubrificantes-grau-alimenticio': ['balde', 'H1 Food', 'w'],
'lubrificantes-lubrificante-foodgrade-sintetico-biodegradavel': ['frasco', 'Bio H1', 'f2'],
'lubrificantes-fluido-hidraulico-antichama': ['tambor', 'Antichama', 'af'],
'lubrificantes-refrilene-fluido-sintetico-lubrificante': ['galao', 'Refrilene', 'f2'],
'lubrificantes-lubrificante-para-manutencao': ['borrifador', 'Manutenção', 'f2'],
'lubrificantes-oleos-soluveis-para-usinagem': ['bombona', 'Solúvel', 'f2'],
'lubrificantes-fluido-de-corte': ['balde', 'Fluido corte', 'f2'],
'lubrificantes-fluido-de-corte-integral': ['tambor', 'Integral', 'f2'],
'lubrificantes-lubrificante-para-usinagem-de-metais': ['lata', 'Usinagem', 'w'],
'lubrificantes-lubrificante-para-usinagem-media-e-severa-de-metais': ['lata', 'Severa', 'af'],
'lubrificantes-unicort-fluido-de-corte-especial': ['galao', 'Unicort', 'af'],
'lubrificantes-deltacut': ['frasco', 'Deltacut', 'w'],
'lubrificantes-metalform': ['bombona', 'Metalform', 'af'],
'lubrificantes-aditivo-para-solucao-de-molha': ['frasco', 'Molha', 'af'],
'lubrificantes-desmoldantes-para-plastico': ['aerosol', 'Desmoldante', 'f2'],
'lubrificantes-desengraxante-biodegradavel-multiuso': ['borrifador', 'Bio', 'w'],
'lubrificantes-desengraxante-levemente-acido': ['galao', 'Ácido leve', 'w'],
'lubrificantes-desengraxante-a-base-de-solvente': ['lata', 'Solvente', 'f2'],
'lubrificantes-desengraxante-desoxidante-fosfatizante-e-preparador-de-superficies': ['tambor', 'Fosfatizante', 'w'],
'lubrificantes-limpador-de-contatos-eletricos': ['aerosol', 'Contatos', 'af'],
'lubrificantes-freolone-limpa-contatos-eletroeletronicos': ['aerosol', 'Freolone', 'w'],
'lubrificantes-alumax-produtos-para-limpeza-de-aluminio': ['bombona', 'Alumax', 'w'],
'lubrificantes-lupacid-detergente-acido': ['galao', 'Lupacid', 'f2'],
'lubrificantes-lc-001-solvente-para-limpeza-com-acao-fortemente-ativa': ['lata', 'LC 001', 'w'],
'lubrificantes-remocel-desengraxante-concentrado-para-pisos-e-equipamentos': ['balde', 'Remocel', 'af'],
'lubrificantes-biogel-gel-para-limpeza-de-maos': ['pote', 'Biogel', 'w'],
'lubrificantes-inibidor-de-ferrugem': ['aerosol', 'Antiferrugem', 'f2'],
'lubrificantes-rustin-oleo-protetivo-desaguante': ['tambor', 'Rustin', 'f2'],
'lubrificantes-liquidos-penetrantes-visiveis-spotcheck': ['aerosol', 'Spotcheck', 'af'],
'lubrificantes-liquidos-penetrantes-fluorescentes-zyglo': ['frasco', 'Zyglo', 'f2'],
'lubrificantes-particulas-magneticas-visiveis-magnavis': ['pote', 'Magnavis', 'f2'],
'lubrificantes-particulas-magneticas-fluorescentes-magnaglo': ['pote', 'Magnaglo', 'af'],
'lubrificantes-marcador-industrial': ['marcador', 'Marcador', 'w'],
'lubrificantes-fluido-de-layout': ['lata', 'Layout', 'f2'],
'lubrificantes-arclean': ['borrifador', 'Arclean', 'af'],
'lubrificantes-artemp': ['pote', 'Artemp', 'f2'],
'lubrificantes-roxil': ['bisnaga', 'Roxil', 'f2']
};
function guia(o = {}) {
const { w = 1, label, extra = '', bloco = 'f', trilho = 'f2', strip = false, scale = false, h = 1 } = o;
const by = 66 - 12 * (h - 1), bw = 96 * w;
let s = P('M20 128L230 128L270 108L60 108Z', trilho) + P('M20 128V150H230V128ZM230 150L270 130V108', trilho) + range(5).map(i => E(70 + i * 40, 118, 7, 3, 'w')).join('');
if (strip) s += P('M24 126L232 126L268 110', 'a');
s += P(`M${110 - bw / 2 + 48} ${by + 18}l40 -20h${bw}l-40 20Z`, bloco) + R(110 - bw / 2 + 48, by + 18, bw, 128 - by - 18, bloco) + P(`M${110 + bw / 2 + 48} ${by + 18}l40 -20V${108}l-40 20Z`, bloco);
s += R(110 - bw / 2 + 40, by + 26, 8, 30, 'f2', 2) + C(110 + 48, by + 8, 4, 'w') + C(110 + 48 + bw / 2 - 12, by + 8, 4, 'w') + C(110 + 48 - bw / 2 + 28, by + 8, 4, 'w');
if (scale) s += range(20).map(i => L(30 + i * 10, 150, 30 + i * 10, 150 - (i % 5 ? 5 : 10), 'a')).join('');
return s + extra;
}
function fuso(o = {}) {
const { pitch = 8, nut = 'f', nutW = 70, extra = '', d = 22, label } = o;
let s = R(16, 92 - d / 2, 268, d, 'f2', 3) + range(Math.floor(240 / pitch)).map(i => L(30 + i * pitch, 92 - d / 2, 30 + i * pitch + pitch / 2, 92 + d / 2, 'w0')).join('');
s += R(120, 92 - 30, nutW, 60, nut, 6) + R(108, 92 - 40, 14, 80, nut, 3) + C(115, 62, 3, 'w') + C(115, 122, 3, 'w');
return s + extra;
}
const MOV = {
'guias-lineares': () => [guia(), 'Guia linear'],
'movimentacao-linear-guia-linear': () => [guia({ w: 0.8 }), 'Guia de esferas'],
'movimentacao-linear-guia-linear-de-perfil-largo': () => [guia({ w: 1.4, h: 0.8 }), 'Perfil largo'],
'movimentacao-linear-guia-linear-de-posicionamento': () => [guia({ scale: true }) + R(240, 40, 50, 30, 'f2', 4) + L(240, 70, 210, 100), 'Posicionamento'],
'movimentacao-linear-guia-linear-de-baixo-ruido': () => [guia({ bloco: 'w' }) + P('M250 50q10 10 0 20M262 44q16 16 0 32', 'a'), 'Baixo ruído'],
'movimentacao-linear-guia-linear-autolubrificante': () => [guia() + R(60, 70, 12, 30, 'af', 3) + C(66, 64, 5, 'af'), 'Autolubrificante'],
'movimentacao-linear-guia-linear-hard-chrome': () => [guia({ trilho: 'w', bloco: 'w' }) + T(150, 46, 'Cr', 14, 'ta'), 'Hard Chrome'],
'movimentacao-linear-guia-linear-de-resistencia-termica': () => [guia() + range(3).map(i => P(`M${234 + i * 16} 80c-8-10 8-18 0-28s8-18 0-28`, 'a')).join(''), 'Resistência térmica'],
'movimentacao-linear-sistema-dust-proof-para-guia-linear': () => [guia({ strip: true }) + R(52, 78, 10, 46, 'd', 2), 'Dust Proof'],
'rolamentos-lineares': () => [P('M70 50H210A22 42 0 0 1 210 134H70Z', 'f') + E(70, 92, 22, 42, 'f2') + E(70, 92, 14, 28, 'w') + range(4).map(i => L(90 + i * 34, 50, 90 + i * 34, 134, 'w')).join('') + R(230, 84, 56, 16, 'w'), 'Rolamento linear'],
'movimentacao-linear-fusos-de-esferas-laminados-retificados': () => [fuso({ pitch: 10 }), 'Laminado / retificado'],
'movimentacao-linear-fusos-de-esferas-para-alta-carga': () => [fuso({ pitch: 12, nutW: 110, d: 30 }), 'Alta carga'],
'movimentacao-linear-fusos-de-esferas-para-alta-velocidade': () => [fuso({ pitch: 20, nutW: 60, d: 18 }) + P('M210 40h50l-10-8M210 40l0 0', 'a'), 'Alta velocidade'],
'movimentacao-linear-fusos-de-esferas-refrigerados': () => [fuso({ pitch: 10, d: 26 }) + R(16, 88, 268, 8, 'w', 4) + P('M10 92h-6M290 92h6', 'a'), 'Refrigerado'],
'movimentacao-linear-fusos-de-rolos': () => [fuso({ pitch: 6, nut: 'f2', nutW: 90 }) + range(5).map(i => R(132 + i * 14, 58, 8, 68, 'w', 4)).join(''), 'Fuso de rolos'],
'movimentacao-linear-mancais-de-apoio-para-fusos': () => [R(40, 70, 120, 22, 'f2') + R(150, 44, 90, 96, 'f', 6) + C(195, 92, 26, 'w') + C(195, 92, 12, 'f2') + R(160, 140, 70, 14, 'f', 3) + C(166, 56, 4, 'w') + C(224, 56, 4, 'w') + R(240, 82, 48, 20, 'f2'), 'Mancal de apoio BK / BF'],
'movimentacao-linear-motores-lineares': () => [P('M20 140H250L280 120H50Z', 'f2') + range(9).map(i => R(36 + i * 24, 124, 16, 10, i % 2 ? 'af' : 'd', 1)).join('') + R(90, 70, 110, 50, 'f', 6) + P('M90 70l20-14h110l-20 14ZM200 70l20-14v50l-20 14Z', 'f') + P('M220 70q30-20 50-10', 'a'), 'Motor linear']
};
const AUTO = {
'robos-articulados/rt605': () => [R(110, 150, 80, 12, 'f') + R(126, 130, 48, 20) + P('M140 130L128 80A12 12 0 0 1 152 78L162 130Z') + C(140, 80, 8, 'w') + P('M136 70L210 44A10 10 0 0 1 218 62L144 88Z') + C(214, 52, 6, 'w') + P('M220 58L246 70', 'a') + R(244, 64, 12, 18, 'f2', 2), 'RT605'],
'robos-articulados/ra620': () => [R(90, 148, 120, 14, 'f') + R(108, 120, 84, 28) + P('M130 120L116 52A16 16 0 0 1 148 48L170 120Z') + C(132, 52, 10, 'w') + P('M126 40L226 20A14 14 0 0 1 232 46L134 66Z') + C(228, 32, 8, 'w') + R(238, 26, 26, 22, 'f2', 4) + P('M264 30h14M264 44h14', 'a'), 'RA620'],
'servomotores/controlador-himc': () => [R(60, 40, 180, 110, 'f', 8) + R(76, 56, 80, 50, 'w', 4) + range(6).map(i => R(170, 56 + i * 13, 52, 7, 'f2', 2)).join('') + range(8).map(i => C(84 + i * 16, 126, 4, i % 3 ? 'd' : 'af')).join(''), 'HIMC'],
'fusos-maquinas-operatrizes/fusos-romi': () => [fuso({ pitch: 10 }) + R(250, 70, 30, 44, 'f', 4), 'Romi'],
'fusos-maquinas-operatrizes/fusos-okuma': () => [fuso({ pitch: 12, nutW: 90 }) + R(20, 70, 30, 44, 'f', 4), 'Okuma'],
'fusos-maquinas-operatrizes/fusos-chiron': () => [fuso({ pitch: 16, nutW: 60, d: 18 }), 'Chiron'],
'fusos-maquinas-operatrizes/fusos-grob': () => [fuso({ pitch: 8, nutW: 80, d: 28, nut: 'f2' }), 'Grob'],
'fusos-maquinas-operatrizes/fusos-fanuc-robodrill': () => [fuso({ pitch: 12, nutW: 70, d: 20 }) + R(240, 66, 44, 52, 'f2', 4), 'Robodrill'],
'boston-gear/redutores-helicoidais': () => [R(70, 60, 120, 90, 'f', 10) + C(130, 105, 30, 'f2') + C(130, 105, 10, 'w') + R(190, 80, 60, 44, 'f2', 6) + R(250, 94, 36, 16, 'w') + R(60, 150, 140, 12, 'f', 3), 'Helicoidal'],
'fusos-de-esferas-hiwin/super-s': () => [fuso({ pitch: 14, nutW: 64, nut: 'w' }), 'Super S'],
'fusos-de-esferas-hiwin/super-t-q1': () => [fuso({ pitch: 10, nutW: 84, extra: R(150, 54, 30, 8, 'af', 2) }), 'Super T / Q1'],
'fusos-de-esferas-hiwin/heavy-load': () => [fuso({ pitch: 12, nutW: 120, d: 34 }), 'Heavy Load'],
'fusos-de-esferas-hiwin/castanha-rotativa': () => [fuso({ pitch: 10, nutW: 70 }) + C(155, 92, 46, '') + P('M155 40a52 52 0 0 1 46 26', 'a'), 'R1 / R2'],
'fusos-de-esferas-hiwin/ball-spline': () => [R(16, 80, 268, 24, 'f2', 3) + range(4).map(i => L(16, 84 + i * 5, 284, 84 + i * 5, 'w')).join('') + R(120, 60, 70, 64, 'f', 6) + R(108, 50, 14, 84, 'f', 3), 'Ball spline'],
'guias-lineares-hiwin/cg': () => [guia({ w: 1, h: 1.1 }), 'CG'],
'guias-lineares-hiwin/we': () => [guia({ w: 1.5, h: 0.7 }), 'WE'],
'guias-lineares-hiwin/qh-qe': () => [guia({ bloco: 'w', w: 0.9 }) + R(70, 74, 12, 30, 'f2', 3), 'QH / QE / QW / QR'],
'robo-scara-serie-lu/rs405-500': () => [R(60, 120, 50, 40) + R(66, 70, 38, 50) + P('M85 62h110a14 14 0 0 1 0 28h-110a14 14 0 0 1 0-28Z') + C(85, 76, 6, 'w') + P('M195 66h60a12 12 0 0 1 0 24h-60', 'f2') + R(248, 50, 12, 70, 'f', 3) + L(254, 120, 254, 150, 'a'), 'RS405-500'],
'robo-scara-serie-lu/rs410-700': () => [R(50, 120, 56, 40) + R(58, 66, 40, 54) + P('M78 58h130a15 15 0 0 1 0 30h-130a15 15 0 0 1 0-30Z') + C(78, 73, 6, 'w') + P('M208 62h56a12 12 0 0 1 0 24h-56', 'f2') + R(258, 46, 12, 74, 'f', 3) + L(264, 120, 264, 154, 'a'), 'RS410-700'],
'robo-scara-serie-lu/rs410-800': () => [R(30, 120, 56, 40) + R(38, 66, 40, 54) + P('M58 58h150a15 15 0 0 1 0 30h-150a15 15 0 0 1 0-30Z') + C(58, 73, 6, 'w') + P('M208 62h66a12 12 0 0 1 0 24h-66', 'f2') + R(266, 46, 12, 74, 'f', 3) + L(272, 120, 272, 156, 'a'), 'RS410-800']
};
const KINDS = [CORREIAS, MANCAIS, ACOP, ROL, OUTROS, LUB, MOV];
const wrap = (body, label, alt) =>
`<svg class="desenho" viewBox="0 0 300 200" role="img" aria-label="${alt}"><g class="dz">${body}</g>${label ? T(150, 188, label, 13) : ''}</svg>`;
const escA = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export function desenhoProduto(p) {
const id = p.id;
const alt = escA('Desenho técnico: ' + (p.name || id));
if (CORREIAS[id]) { const o = CORREIAS[id]; return wrap(correia(o), o.label, alt); }
if (MANCAIS[id]) return wrap(MANCAIS[id][0], MANCAIS[id][1], alt);
for (const tab of [ACOP, ROL, OUTROS, MOV]) if (tab[id]) {
const out = tab[id]();
return wrap(out[0], out[1], alt);
}
if (LUB[id]) { const [k, nome, c] = LUB[id]; return wrap(PACK[k]((x, y, size = 12) => T(x, y, nome, size, c === 'af' ? 'tw' : 'tb'), c), '', alt); }
return '';
}
export function desenhoAuto(cat, slug, name) {
const f = AUTO[cat + '/' + slug];
if (!f) return '';
const [body, label] = f();
return wrap(body, label, escA('Desenho técnico: ' + (name || slug)));
}
export const DESENHO_IDS = [...KINDS.flatMap(k => Object.keys(k))];
export const DESENHO_AUTO = Object.keys(AUTO);
