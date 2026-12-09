import { exigeFaixa, exigePositivo, erro, formata } from './util.js';
// Dose do formulado = necessidade ÷ (teor/100), para cada nutriente; usa a maior e mostra o que cada um fornece.
const NUT = [['N', 'necN', 'teorN'], ['P₂O₅', 'necP', 'teorP'], ['K₂O', 'necK', 'teorK']];
export function calcula(e) {
  for (const [, nec, teor] of NUT) {
    const f = exigeFaixa(e, nec, 'a necessidade do nutriente', 0) || exigeFaixa(e, teor, 'o teor no adubo', 0, 100);
    if (f) return f;
  }
  const f = exigePositivo(e, 'areaHa', 'a área');
  if (f) return f;
  let dose = 0;
  for (const [, nec, teor] of NUT) {
    if (e[nec] > 0 && e[teor] === 0) return erro(teor, 'Este adubo não tem esse nutriente. Use um teor maior que zero ou zere a necessidade.');
    if (e[nec] > 0) dose = Math.max(dose, e[nec] / (e[teor] / 100));
  }
  if (dose === 0) return erro('necP', 'Informe a necessidade de pelo menos um nutriente.');
  const fornecido = Object.fromEntries(NUT.map(([n, , teor]) => [n, dose * e[teor] / 100]));
  const linhas = NUT.map(([n, nec]) => `${n}: ${formata(fornecido[n], 0)} kg/ha (pedido ${formata(e[nec], 0)})`).join(' · ');
  return { ok: true, resultado: { doseKgHa: dose, totalKg: dose * e.areaHa, fornecidoN: fornecido.N, fornecidoP: fornecido['P₂O₅'], fornecidoK: fornecido['K₂O'] },
    resumo: `${formata(dose, 0)} kg/ha do adubo`,
    resumoHtml: `<p class="grande">${formata(dose, 0)} kg/ha do adubo</p><p>Total para a área: ${formata(dose * e.areaHa, 0)} kg</p><p>${linhas}</p>` };
}
