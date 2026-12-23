// Calcula o exemplo que cada página mostra antes de a pessoa digitar: valores que já vêm nos campos + "exemplo" dos vazios.
const modulos = {};
export async function carregaCalculos(ferramentas) {
  for (const t of ferramentas) modulos[t.calc] ??= await import(`./calc/${t.calc}.js`);
}
export function calculosDe(t, trocas = {}) {
  const entradas = Object.fromEntries(t.campos.map((c) => [c.id, c.padrao ?? c.exemplo]).concat(Object.entries(trocas)));
  const r = modulos[t.calc].calcula(entradas);
  if (!r.ok) throw new Error(`Exemplo inválido em ${t.slug}: ${r.msg}`);
  return { entradas, r };
}
