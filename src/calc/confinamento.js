import { exigePositivo, exigeFaixa, formata } from './util.js';
// Matéria seca/dia = peso vivo × consumo (%PV); matéria natural = MS ÷ teor de MS; custo = MN × preço.
export function calcula(e) {
  const f = exigePositivo(e, 'pesoVivo', 'o peso vivo') || exigeFaixa(e, 'consumoPv', 'o consumo em % do peso vivo', 1, 4)
    || exigeFaixa(e, 'materiaSeca', 'a matéria seca da dieta', 20, 95) || exigePositivo(e, 'precoKg', 'o preço do kg da dieta')
    || exigePositivo(e, 'dias', 'o número de dias') || exigePositivo(e, 'cabecas', 'o número de animais');
  if (f) return f;
  const kgMs = e.pesoVivo * e.consumoPv / 100;
  const kgMn = kgMs / (e.materiaSeca / 100);
  const custoDia = kgMn * e.precoKg;
  const custoTotal = custoDia * e.dias * e.cabecas;
  // com mais de um animal, o total do lote também aparece na barra do celular
  const animais = e.cabecas === 1 ? '1 animal' : `${formata(e.cabecas, 0)} animais`;
  const dias = e.dias === 1 ? '1 dia' : `${formata(e.dias, 0)} dias`;
  return { ok: true, resultado: { kgMs, kgMn, custoDia, custoTotal }, resumo: `R$ ${formata(custoDia)} por animal por dia`,
    resumoHtml: `<p class="grande">R$ ${formata(custoDia)} por animal por dia</p><p${e.cabecas > 1 ? ' class="na-barra"' : ''}>Para ${animais} em ${dias}: R$ ${formata(custoTotal)}.</p><p>Cada animal come ${formata(kgMn, 1)} kg de dieta por dia (${formata(kgMs, 1)} kg de matéria seca).</p>` };
}
