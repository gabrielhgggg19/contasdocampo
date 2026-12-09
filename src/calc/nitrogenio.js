import { exigePositivo, erro, formata } from './util.js';
// Quantidade do adubo = dose de N ÷ (teor de N/100). Teores usuais: ureia 45%, sulfato de amônio 20%, nitrato de amônio 32%.
export const FONTES = { ureia: 45, sulfato: 20, nitrato: 32 };
export function calcula(e) {
  const f = exigePositivo(e, 'doseN', 'a dose de nitrogênio') || exigePositivo(e, 'areaHa', 'a área');
  if (f) return f;
  if (!Object.hasOwn(FONTES, e.fonte)) return erro('fonte', 'Escolha o adubo.');
  const kgHa = e.doseN / (FONTES[e.fonte] / 100);
  return { ok: true, resultado: { kgHa, totalKg: kgHa * e.areaHa, sacos: (kgHa * e.areaHa) / 50 },
    resumo: `${formata(kgHa, 0)} kg/ha do adubo`,
    resumoHtml: `<p class="grande">${formata(kgHa, 0)} kg/ha do adubo</p><p>Total: ${formata(kgHa * e.areaHa, 0)} kg (${formata((kgHa * e.areaHa) / 50, 1)} sacos de 50 kg)</p>` };
}
