import { exigePositivo, formata } from './util.js';
// GMD = (peso atual − peso inicial) ÷ dias; dias até o alvo = (peso alvo − peso atual) ÷ GMD.
export function calcula(e) {
  const f = exigePositivo(e, 'pesoInicial', 'o peso inicial') || exigePositivo(e, 'pesoAtual', 'o peso atual')
    || exigePositivo(e, 'dias', 'o número de dias') || exigePositivo(e, 'pesoAlvo', 'o peso de abate');
  if (f) return f;
  const gmd = (e.pesoAtual - e.pesoInicial) / e.dias;
  if (gmd <= 0) {
    return { ok: true, resultado: { gmd, diasAbate: null }, resumo: 'O lote não ganhou peso',
      resumoHtml: `<p class="grande">${formata(gmd, 3)} kg/dia por animal</p><p>O lote perdeu ou manteve peso no período, então não dá para prever a data de abate.</p>` };
  }
  const falta = Math.max(0, e.pesoAlvo - e.pesoAtual);
  const diasAbate = falta / gmd;
  return { ok: true, resultado: { gmd, diasAbate }, resumo: `${formata(gmd, 3)} kg por dia por animal`,
    resumoHtml: `<p class="grande">${formata(gmd, 3)} kg/dia por animal</p><p>${falta === 0 ? 'O lote já chegou ao peso de abate.' : `Faltam cerca de ${formata(diasAbate, 0)} dias para chegar a ${formata(e.pesoAlvo, 0)} kg.`}</p>` };
}
