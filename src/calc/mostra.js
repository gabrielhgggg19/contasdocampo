// Separa o resultado de uma calculadora em número grande, unidade e detalhes, para mostrar no brinco.
// Usado no navegador (app.js) e na montagem das páginas (build.mjs).
export function partes(r) {
  const ps = [...(r.resumoHtml || `<p>${r.resumo}</p>`).matchAll(/<p[^>]*>(.*?)<\/p>/g)].map((m) => m[1]);
  const [grande, ...detalhes] = ps;
  const m = grande.match(/^((?:R\$ )?-?[\d.]+(?:,\d+)?(?:%| @)?)(?:\s+(.*))?$/);
  return m ? { num: m[1], rotulo: m[2] || '', detalhes } : { num: '', rotulo: grande, detalhes };
}
