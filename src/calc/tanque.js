import { exigePositivo, formata } from './util.js';
export function calcula(e) {
  const f = exigePositivo(e, 'dose', 'a dose do produto')
    || exigePositivo(e, 'capacidade', 'a capacidade do tanque')
    || exigePositivo(e, 'volumeCalda', 'o volume de calda');
  if (f) return f;
  const haPorTanque = e.capacidade / e.volumeCalda;
  const produto = e.dose * haPorTanque;
  return { ok: true, resultado: { produto, haPorTanque },
    resumo: `${formata(produto)} de produto por tanque`,
    resumoHtml: `<p class="grande">${formata(produto)} L ou kg por tanque</p><p>Cada tanque cobre ${formata(haPorTanque)} hectares</p>` };
}
