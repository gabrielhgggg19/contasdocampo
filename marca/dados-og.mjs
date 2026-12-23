// Lista para marca/gerar-og.py: uma imagem de compartilhamento por página, com a conta de exemplo no brinco.
import { readFileSync, readdirSync } from 'node:fs';
import { ferramentas, SECOES } from '../build.mjs';
import { calculosDe } from '../src/exemplos.mjs';
import { partes } from '../src/calc/mostra.js';
const paginas = readdirSync('src/pages').map((f) => JSON.parse(readFileSync(`src/pages/${f}`, 'utf8')));
console.log(JSON.stringify([
  { slug: '', secao: 'pecuaria', h1: 'As contas do campo, feitas na hora', resumo: 'Calculadoras grátis para quem planta e cria.' },
  ...Object.entries(SECOES).map(([k, v]) => ({ slug: k, secao: k, h1: v.titulo, resumo: v.texto })),
  ...paginas.map((p) => ({ slug: p.slug, secao: 'lavoura', h1: p.h1, resumo: 'Calculadoras grátis para quem planta e cria.' })),
  ...ferramentas.map((t) => { const p = partes(calculosDe(t).r); return { slug: t.slug, secao: t.secao, h1: t.h1, resumo: t.resumoCurto, num: p.num, rot: p.rotulo }; }),
]));
