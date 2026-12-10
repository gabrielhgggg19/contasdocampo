import { exigePositivo, erro, formata } from './util.js';
// Taxa de prenhez = prenhes ÷ vacas expostas; natalidade = bezerros nascidos ÷ vacas expostas.
export function calcula(e) {
  const f = exigePositivo(e, 'vacas', 'o número de vacas') || exigePositivo(e, 'prenhes', 'o número de vacas prenhes');
  if (f) return f;
  if (e.prenhes > e.vacas) return erro('prenhes', 'Vacas prenhes não podem ser mais que as vacas expostas.');
  const b = typeof e.bezerros === 'number' && e.bezerros > 0 ? e.bezerros : null;
  if (b !== null && b > e.vacas * 1.1) return erro('bezerros', 'Confira o número de bezerros: está maior que o de vacas.');
  const taxaPrenhez = e.prenhes / e.vacas * 100;
  const natalidade = b === null ? null : b / e.vacas * 100;
  return { ok: true, resultado: { taxaPrenhez, natalidade }, resumo: `${formata(taxaPrenhez, 1)}% de prenhez`,
    resumoHtml: `<p class="grande">${formata(taxaPrenhez, 1)}% de prenhez</p><p>${natalidade === null ? `${formata(e.vacas - e.prenhes, 0)} vacas ficaram vazias.` : `Natalidade de ${formata(natalidade, 1)}%: ${formata(b, 0)} bezerros de ${formata(e.vacas, 0)} vacas.`}</p>` };
}
