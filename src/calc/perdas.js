import { exigePositivo, exigeFaixa, formata } from './util.js';
// Embrapa Soja: grãos coletados em área conhecida; kg/ha = g/m² × 10; tolerância de 1 saca/ha.
export function calcula(e) {
  const f = exigeFaixa(e, 'graos', 'o número de grãos', 0)
    || exigePositivo(e, 'areaM2', 'a área da amostra')
    || exigePositivo(e, 'peso100', 'o peso de 100 grãos');
  if (f) return f;
  const gM2 = (e.graos / e.areaM2) * (e.peso100 / 100);
  const kgHa = gM2 * 10;
  const scHa = kgHa / 60;
  const situacao = scHa <= 1 ? 'Dentro do tolerável (até 1 saca/ha).' : 'Acima do tolerável: revise a regulagem da colhedora.';
  return { ok: true, resultado: { kgHa, scHa },
    resumo: `${formata(scHa, 2)} sacas por hectare perdidas`,
    resumoHtml: `<p class="grande">${formata(scHa, 2)} sc/ha perdidas</p><p>${formata(kgHa, 1)} kg por hectare. ${situacao}</p>` };
}
