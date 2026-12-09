import { exigePositivo, exigeFaixa, formata } from './util.js';
// NC (t/ha) = (V2 − V1) × T / PRNT — método da saturação por bases (Embrapa).
export function calcula(e) {
  const f = exigeFaixa(e, 'V1', 'a saturação por bases atual (V1)', 0, 100)
    || exigeFaixa(e, 'V2', 'a saturação por bases desejada (V2)', 0, 100)
    || exigePositivo(e, 'T', 'a CTC a pH 7 (T)')
    || exigeFaixa(e, 'PRNT', 'o PRNT do calcário', 1, 200)
    || exigePositivo(e, 'areaHa', 'a área');
  if (f) return f;
  const ncTHa = Math.max(0, ((e.V2 - e.V1) * e.T) / e.PRNT);
  const totalT = ncTHa * e.areaHa;
  if (ncTHa === 0) {
    return { ok: true, resultado: { ncTHa, totalT }, resumo: 'O solo não precisa de calcário',
      resumoHtml: '<p class="grande">Não precisa de calcário</p><p>A saturação por bases atual já está igual ou acima da desejada.</p>' };
  }
  return { ok: true, resultado: { ncTHa, totalT }, resumo: `${formata(ncTHa)} t/ha de calcário`,
    resumoHtml: `<p class="grande">${formata(ncTHa)} t/ha de calcário</p><p>Total para a área: ${formata(totalT)} toneladas</p>` };
}
