import { exigePositivo, formata } from './util.js';
// Total = cabeças × consumo (g/dia) × dias ÷ 1000; sacos = total ÷ peso do saco.
export function calcula(e) {
  const f = exigePositivo(e, 'cabecas', 'o número de animais') || exigePositivo(e, 'consumoG', 'o consumo por animal')
    || exigePositivo(e, 'dias', 'o número de dias') || exigePositivo(e, 'saco', 'o peso do saco');
  if (f) return f;
  const totalKg = e.cabecas * e.consumoG * e.dias / 1000;
  const sacos = totalKg / e.saco;
  return { ok: true, resultado: { totalKg, sacos }, resumo: `${formata(totalKg, 1)} kg de sal mineral`,
    resumoHtml: `<p class="grande">${formata(totalKg, 1)} kg de sal</p><p>São ${formata(sacos, 1)} sacos de ${formata(e.saco, 0)} kg para ${formata(e.dias, 0)} dias. Compre ${formata(Math.ceil(sacos), 0)} sacos.</p>` };
}
