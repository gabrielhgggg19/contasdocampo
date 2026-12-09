import { exigePositivo, formata } from './util.js';
const r$ = (n) => `R$ ${formata(n)}`;
export function calcula(e) {
  const f = exigePositivo(e, 'custoHa', 'o custo por hectare')
    || exigePositivo(e, 'scHa', 'a produtividade')
    || exigePositivo(e, 'precoSaca', 'o preço da saca');
  if (f) return f;
  const custoPorSaca = e.custoHa / e.scHa;
  const scEquilibrio = e.custoHa / e.precoSaca;
  const lucroHa = e.scHa * e.precoSaca - e.custoHa;
  const linha = lucroHa >= 0 ? `Lucro estimado: ${r$(lucroHa)} por hectare` : `Prejuízo estimado: ${r$(-lucroHa)} por hectare`;
  return { ok: true, resultado: { custoPorSaca, scEquilibrio, lucroHa },
    resumo: `${r$(custoPorSaca)} por saca`,
    resumoHtml: `<p class="grande">${r$(custoPorSaca)} por saca</p><p>Ponto de equilíbrio: ${formata(scEquilibrio, 1)} sc/ha</p><p>${linha}</p>` };
}
