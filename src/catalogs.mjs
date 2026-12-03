import fs from 'node:fs';
// PDF catalogues shown on /catalogos/ and on each brand page, and searched by content.
// brand: a name from the brands in assets/catalog.json, or 'JUND-ROL' for the company's own catalogue.
// Source: `file` (a PDF already in assets/) or `url` + `sha1` (downloaded at build time to assets/catalogos/<id>.pdf).
// covers: brands that appear inside a general catalogue, with the page range, so their brand page links to it.
export const CATALOGS = [
  {
    id: 'jundrol-catalogo-de-produtos',
    brand: 'JUND-ROL',
    title: 'Catálogo de produtos Jund-Rol',
    file: 'assets/catalogo-jundrol.pdf',
    covers: [
      { brand: 'OPTIBELT', from: 11, to: 16 },
      { brand: 'FRM', from: 17, to: 18 }
    ]
  },
  {
    id: 'nsk-catalogo-geral-de-rolamentos',
    brand: 'NSK',
    title: 'Catálogo Geral de Rolamentos',
    original: 'Rolling Bearings for Industrial Machinery · CAT. No. E1103',
    language: 'inglês',
    url: 'https://drive.google.com/file/d/1kCGxSTXuFFFNNxPklfjtxCQOAvBoKGH-/view?usp=drive_link',
    sha1: 'a3178d546dc4914311cd6fa80296ce4057213a91'
  }
];

// Optional texts for the brand pages, written or approved by the company. Brands without one get a short
// line built from the site data (line of products and categories), with no claims added.
export const BRAND_TEXT = {};

CATALOGS.push(...JSON.parse(fs.readFileSync('content/catalogos-drive.json', 'utf8')));
