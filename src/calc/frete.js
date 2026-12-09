import { exigePositivo, formata } from './util.js';
// Frete por saca = frete (R$/tonelada) × 60 kg ÷ 1.000 kg.
export function calcula(e) {
  const f = exigePositivo(e, 'freteTon', 'o frete por tonelada') || exigePositivo(e, 'precoSaca', 'o preço da saca');
  if (f) return f;
  const freteSaca = (e.freteTon * 60) / 1000;
  const liquido = e.precoSaca - freteSaca;
  const pct = (freteSaca / e.precoSaca) * 100;
  return { ok: true, resultado: { freteSaca, liquido, pct }, resumo: `R$ ${formata(freteSaca)} de frete por saca`,
    resumoHtml: `<p class="grande">R$ ${formata(freteSaca)} por saca</p><p>Sobra R$ ${formata(liquido)} por saca depois do frete. O frete leva ${formata(pct, 1)}% do preço.</p>` };
}
