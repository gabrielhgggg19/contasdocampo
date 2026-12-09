import { exigeFaixa, exigePositivo, erro, formata } from './util.js';
// Embrapa Cerrados (Sousa & Lobato): NG (kg/ha) = 50 × argila (%) anuais; 75 × argila (%) perenes.
const FATOR = { anual: 50, perene: 75 };
export function calcula(e) {
  const f = exigeFaixa(e, 'argila', 'o teor de argila', 0, 100) || exigePositivo(e, 'areaHa', 'a área');
  if (f) return f;
  if (!Object.hasOwn(FATOR, e.tipo)) return erro('tipo', 'Escolha o tipo de cultura.');
  const kgHa = FATOR[e.tipo] * e.argila;
  const totalKg = kgHa * e.areaHa;
  return { ok: true, resultado: { kgHa, totalKg }, resumo: `${formata(kgHa, 0)} kg/ha de gesso`,
    resumoHtml: `<p class="grande">${formata(kgHa, 0)} kg/ha de gesso</p><p>Total para a área: ${formata(totalKg / 1000, 2)} toneladas</p>` };
}
