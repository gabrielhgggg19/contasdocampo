import { exigePositivo, formata } from './util.js';
// UA = peso total ÷ 450 kg; lotação = UA ÷ área (Embrapa).
export function calcula(e) {
  const f = exigePositivo(e, 'cabecas', 'o número de animais') || exigePositivo(e, 'pesoMedio', 'o peso médio')
    || exigePositivo(e, 'areaHa', 'a área de pasto');
  if (f) return f;
  const ua = (e.cabecas * e.pesoMedio) / 450;
  const uaHa = ua / e.areaHa;
  return { ok: true, resultado: { ua, uaHa, cabHa: e.cabecas / e.areaHa }, resumo: `${formata(uaHa, 2)} UA por hectare`,
    resumoHtml: `<p class="grande">${formata(uaHa, 2)} UA/ha</p><p>${formata(ua, 1)} unidades animais no total · ${formata(e.cabecas / e.areaHa, 2)} cabeças por hectare</p>` };
}
