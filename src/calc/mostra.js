// Separa o resultado de uma calculadora em número grande, unidade e detalhes, para mostrar no brinco.
// Usado no navegador (app.js) e na montagem das páginas (build.mjs).
export function partes(r) {
  const ps = [...(r.resumoHtml || `<p>${r.resumo}</p>`).matchAll(/<p([^>]*)>(.*?)<\/p>/g)];
  const [grande, ...detalhes] = ps.map((m) => m[2]);
  // detalhe que também cabe na barra do celular
  const naBarra = ps.find((m) => m[1].includes('na-barra'))?.[2];
  const m = grande.match(/^((?:R\$ )?-?[\d.]+(?:,\d+)?(?:%| @)?)(?:\s+(.*))?$/);
  return m ? { num: m[1], rotulo: m[2] || '', detalhes, naBarra } : { num: '', rotulo: grande, detalhes, naBarra };
}
// "R$" e o valor ficam sempre na mesma linha.
export const semQuebra = (t) => t.split('R$ ').join('R$\u00a0');
