import { exigePositivo, formata } from './util.js';
// Custo por litro = custo do mês ÷ (litros por dia × 30); lucro = (preço − custo) × litros do mês.
export function calcula(e) {
  const f = exigePositivo(e, 'litrosDia', 'os litros por dia') || exigePositivo(e, 'custoMes', 'o custo do mês')
    || exigePositivo(e, 'precoLitro', 'o preço pago por litro');
  if (f) return f;
  const litrosMes = e.litrosDia * 30;
  const custoLitro = e.custoMes / litrosMes;
  const lucroMes = (e.precoLitro - custoLitro) * litrosMes;
  const txt = lucroMes >= 0 ? `Sobra R$ ${formata(lucroMes)} por mês` : `Falta R$ ${formata(-lucroMes)} por mês para pagar os custos`;
  return { ok: true, resultado: { custoLitro, lucroMes }, resumo: `R$ ${formata(custoLitro)} por litro`,
    resumoHtml: `<p class="grande">R$ ${formata(custoLitro)} por litro</p><p>${txt}, com ${formata(litrosMes, 0)} litros vendidos a R$ ${formata(e.precoLitro)}.</p>` };
}
