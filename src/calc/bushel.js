import { exigePositivo, erro, formata } from './util.js';
// 1 bushel: soja e trigo = 27,2155 kg; milho = 25,4012 kg (padrão USDA). R$/saca = US$/bu × câmbio × 60 ÷ kg do bushel.
export const KG_BUSHEL = { soja: 27.2155, milho: 25.4012, trigo: 27.2155 };
export function calcula(e) {
  const f = exigePositivo(e, 'precoBushel', 'o preço por bushel') || exigePositivo(e, 'cambio', 'o dólar');
  if (f) return f;
  if (!Object.hasOwn(KG_BUSHEL, e.grao)) return erro('grao', 'Escolha o grão.');
  const reaisSaca = (e.precoBushel * e.cambio * 60) / KG_BUSHEL[e.grao];
  return { ok: true, resultado: { reaisSaca }, resumo: `R$ ${formata(reaisSaca)} por saca`,
    resumoHtml: `<p class="grande">R$ ${formata(reaisSaca)} por saca</p><p>Preço equivalente da bolsa, sem prêmio de porto, frete nem impostos.</p>` };
}
