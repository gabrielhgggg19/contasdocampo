import { exigePositivo, exigeFaixa, formata } from './util.js';
// Arrobas produzidas = cabeças × ganho de peso vivo × rendimento ÷ 15; custo por @ = custo total ÷ arrobas.
export function calcula(e) {
  const f = exigePositivo(e, 'cabecas', 'o número de animais') || exigePositivo(e, 'ganhoKg', 'o ganho de peso por animal')
    || exigeFaixa(e, 'rendimento', 'o rendimento de carcaça', 30, 70) || exigePositivo(e, 'custoTotal', 'o custo total');
  if (f) return f;
  const arrobas = (e.cabecas * e.ganhoKg * e.rendimento / 100) / 15;
  const custoArroba = e.custoTotal / arrobas;
  return { ok: true, resultado: { arrobas, custoArroba }, resumo: `R$ ${formata(custoArroba)} por arroba produzida`,
    resumoHtml: `<p class="grande">R$ ${formata(custoArroba)} por @</p><p>${formata(arrobas, 1)} arrobas produzidas no período. Compare com o preço da arroba para ver se a engorda deu lucro.</p>` };
}
