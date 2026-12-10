import { exigePositivo, exigeFaixa, formata } from './util.js';
// Toneladas = cabeças × kg/dia × dias ÷ 1000 ÷ (1 − perdas); hectares = toneladas ÷ produtividade.
export function calcula(e) {
  const f = exigePositivo(e, 'cabecas', 'o número de animais') || exigePositivo(e, 'consumoKg', 'o consumo por animal')
    || exigePositivo(e, 'dias', 'o número de dias') || exigeFaixa(e, 'perdas', 'as perdas', 0, 50)
    || exigePositivo(e, 'produtividade', 'a produtividade da lavoura');
  if (f) return f;
  const toneladas = e.cabecas * e.consumoKg * e.dias / 1000 / (1 - e.perdas / 100);
  const hectares = toneladas / e.produtividade;
  return { ok: true, resultado: { toneladas, hectares }, resumo: `${formata(toneladas, 1)} toneladas de silagem`,
    resumoHtml: `<p class="grande">${formata(toneladas, 1)} t de silagem</p><p>Plante cerca de ${formata(hectares, 1)} hectares, colhendo ${formata(e.produtividade, 0)} t por hectare.</p>` };
}
