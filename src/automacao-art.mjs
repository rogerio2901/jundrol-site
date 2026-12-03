// Line drawings for the automation pages (own artwork, no third-party images).
// A real photo replaces a drawing when assets/automacao/<slug>.(avif|webp|jpg|png) exists.
const S = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const F = 'class="fill"';
const A = 'class="acc"';

export const ART = {
  'robos-articulados': `<g ${S}>
    <path ${F} d="M70 210h80l-8-22H78z"/>
    <rect ${F} x="86" y="160" width="48" height="28" rx="6"/>
    <path ${F} d="M100 160 92 92a18 18 0 0 1 34-6l20 70z"/>
    <circle cx="110" cy="92" r="9"/>
    <path ${F} d="M104 80 168 50a14 14 0 0 1 14 24l-62 26z"/>
    <circle cx="175" cy="62" r="7"/>
    <path ${F} d="M182 70 206 92l-10 10-24-20"/>
    <path ${A} d="M200 104l8 14M196 108l-6 14"/>
  </g>`,
  'robo-scara': `<g ${S}>
    <rect ${F} x="40" y="150" width="56" height="60" rx="6"/>
    <path d="M40 196h56"/>
    <path ${F} d="M50 150V96h36v54"/>
    <path ${F} d="M50 96 54 78h28l4 18"/>
    <path ${F} d="M68 70a18 18 0 0 1 0 36h80a18 18 0 0 0 0-36z"/>
    <circle cx="68" cy="88" r="7"/><circle cx="148" cy="88" r="7"/>
    <path ${F} d="M148 74h50a14 14 0 0 1 0 28h-50"/>
    <rect ${F} x="186" y="58" width="16" height="60" rx="3"/>
    <path ${A} d="M194 40v118M188 158h12l-2 12h-8z"/>
  </g>`,
  'servomotores': `<g ${S}>
    <rect ${F} x="56" y="80" width="104" height="96" rx="8"/>
    <path d="M70 80v96M146 80v96"/>
    <path ${F} d="M160 92h28v72h-28"/>
    <circle cx="174" cy="104" r="3"/><circle cx="174" cy="152" r="3"/>
    <path ${A} d="M188 128h34"/>
    <path d="M222 122v12"/>
    <rect ${F} x="30" y="104" width="26" height="48" rx="4"/>
    <path d="M30 128H14"/>
  </g>`,
  'fusos-maquinas-operatrizes': `<g ${S}>
    <rect ${F} x="16" y="70" width="208" height="120" rx="8"/>
    <path d="M16 96h208"/>
    <circle cx="36" cy="83" r="4"/><circle cx="52" cy="83" r="4"/>
    <path d="M36 158h168"/>
    <path d="M48 150l6 16M60 150l6 16M72 150l6 16M138 150l6 16M150 150l6 16M162 150l6 16M174 150l6 16M186 150l6 16"/>
    <rect ${F} x="94" y="140" width="38" height="36" rx="4"/>
    <rect ${F} x="26" y="148" width="12" height="20" rx="2"/>
    <rect ${F} x="202" y="148" width="12" height="20" rx="2"/>
    <path ${A} d="M113 140v-30M100 110h26"/>
  </g>`,
  'boston-gear': `<g ${S}>
    <path ${F} d="M40 186h120l-6-14H46z"/>
    <rect ${F} x="56" y="96" width="88" height="76" rx="10"/>
    <circle cx="100" cy="134" r="22"/>
    <circle cx="100" cy="134" r="7"/>
    <path ${A} d="M100 134v58"/>
    <path ${F} d="M144 116h26v36h-26"/>
    <path d="M170 134h28"/>
    <path ${F} d="M202.4 59.0L209.8 60.6L209.8 67.4L202.4 69.0L201.9 70.9L207.5 75.9L204.1 81.9L196.9 79.6L195.6 80.9L197.9 88.1L191.9 91.5L186.9 85.9L185.0 86.4L183.4 93.8L176.6 93.8L175.0 86.4L173.1 85.9L168.1 91.5L162.1 88.1L164.4 80.9L163.1 79.6L155.9 81.9L152.5 75.9L158.1 70.9L157.6 69.0L150.2 67.4L150.2 60.6L157.6 59.0L158.1 57.1L152.5 52.1L155.9 46.1L163.1 48.4L164.4 47.1L162.1 39.9L168.1 36.5L173.1 42.1L175.0 41.6L176.6 34.2L183.4 34.2L185.0 41.6L186.9 42.1L191.9 36.5L197.9 39.9L195.6 47.1L196.9 48.4L204.1 46.1L207.5 52.1L201.9 57.1Z"/><circle cx="180" cy="64" r="8"/>
  </g>`,
  'fusos-de-esferas-hiwin': `<g ${S}>
    <path d="M14 124h212M14 140h212"/>
    <path d="M24 120l10 24M40 120l10 24M56 120l10 24M72 120l10 24M162 120l10 24M178 120l10 24M194 120l10 24M210 120l10 24"/>
    <rect ${F} x="92" y="96" width="62" height="72" rx="6"/>
    <rect ${F} x="80" y="86" width="14" height="92" rx="3"/>
    <circle cx="87" cy="100" r="3"/><circle cx="87" cy="164" r="3"/>
    <path ${A} d="M108 96v-14h30v14"/>
  </g>`,
  'guias-lineares-hiwin': `<g ${S}>
    <path ${F} d="M12 168h216v22H12z"/>
    <path ${F} d="M12 150h216v18H12z"/>
    <circle cx="40" cy="179" r="4"/><circle cx="200" cy="179" r="4"/>
    <path ${F} d="M74 110h92v48h-92z"/>
    <path ${F} d="M62 118h12v36H62zM166 118h12v36h-12z"/>
    <circle cx="96" cy="124" r="4"/><circle cx="144" cy="124" r="4"/>
    <path ${A} d="M90 142h60"/>
  </g>`,
  'robo-scara-serie-lu': `<g ${S}>
    <rect ${F} x="44" y="138" width="60" height="72" rx="6"/>
    <path ${A} d="M56 158h36M56 170h24"/>
    <path ${F} d="M58 138V96h32v42"/>
    <path ${F} d="M74 70a18 18 0 0 1 0 36h76a18 18 0 0 0 0-36z"/>
    <circle cx="74" cy="88" r="7"/><circle cx="150" cy="88" r="7"/>
    <path ${F} d="M150 74h46a14 14 0 0 1 0 28h-46"/>
    <path d="M194 46v120M188 166h12"/>
  </g>`,
  'robos-industriais-hiwin': `<g ${S}>
    <path ${F} d="M20 206h70l-6-18H26z"/>
    <path ${F} d="M40 188l-6-60a14 14 0 0 1 26-6l14 66z"/>
    <path ${F} d="M40 116l50-30a11 11 0 0 1 12 18l-48 30z"/>
    <path d="M102 98l14 14M116 112l-6 10"/>
    <path ${F} d="M140 206h80v-14h-80z"/>
    <path ${F} d="M150 192V126h26v66"/>
    <path ${F} d="M163 112a12 12 0 0 1 0 24h46a12 12 0 0 0 0-24z"/>
    <path ${A} d="M214 90v84"/>
  </g>`,
  'robos-cartesianos': `<g ${S}>
    <rect ${F} x="20" y="86" width="200" height="22" rx="3"/>
    <path d="M20 97h200"/>
    <path ${F} d="M30 108v100M210 108v100"/>
    <path d="M18 208h24M198 208h24"/>
    <rect ${F} x="104" y="74" width="40" height="46" rx="4"/>
    <rect ${F} x="112" y="120" width="24" height="70" rx="3"/>
    <path ${A} d="M124 190v14M116 204h16"/>
    <path d="M64 120v40M60 156l4 8 4-8" />
  </g>`
};
