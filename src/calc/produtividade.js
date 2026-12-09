import { exigePositivo, formata } from './util.js';
const SACA_KG = 60;
export function calcula(e) {
  const falha = exigePositivo(e, 'producaoKg', 'a produção colhida') || exigePositivo(e, 'areaHa', 'a área colhida');
  if (falha) return falha;
  const kgHa = e.producaoKg / e.areaHa;
  const scHa = kgHa / SACA_KG;
  const scTotal = e.producaoKg / SACA_KG;
  return {
    ok: true,
    resultado: { scHa, kgHa, scTotal },
    resumo: `${formata(scHa, 1)} sacas por hectare`,
    resumoHtml: `<p class="grande">${formata(scHa, 1)} sc/ha</p><p>${formata(kgHa, 0)} kg por hectare · ${formata(scTotal, 0)} sacas no total</p>`,
  };
}
