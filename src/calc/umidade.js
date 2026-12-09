import { exigePositivo, exigeFaixa, formata } from './util.js';
// Desconta primeiro a impureza acima do limite e depois a água acima da umidade padrão.
export function calcula(e) {
  const f = exigePositivo(e, 'pesoKg', 'o peso bruto')
    || exigeFaixa(e, 'umidade', 'a umidade do grão', 0, 99)
    || exigeFaixa(e, 'umidadePadrao', 'a umidade padrão', 0, 99)
    || exigeFaixa(e, 'impureza', 'a impureza', 0, 100)
    || exigeFaixa(e, 'impurezaPadrao', 'o limite de impureza', 0, 100);
  if (f) return f;
  const excImp = Math.max(0, e.impureza - e.impurezaPadrao);
  const aposImp = e.pesoKg * (1 - excImp / 100);
  const pesoFinalKg = e.umidade > e.umidadePadrao ? aposImp * (100 - e.umidade) / (100 - e.umidadePadrao) : aposImp;
  const descontoKg = e.pesoKg - pesoFinalKg;
  const pct = (descontoKg / e.pesoKg) * 100;
  return { ok: true, resultado: { pesoFinalKg, descontoKg, pct, sacas: pesoFinalKg / 60 },
    resumo: `${formata(pesoFinalKg, 0)} kg de peso líquido`,
    resumoHtml: `<p class="grande">${formata(pesoFinalKg, 0)} kg líquidos</p><p>Desconto: ${formata(descontoKg, 0)} kg (${formata(pct, 2)}%) · ${formata(pesoFinalKg / 60, 1)} sacas de 60 kg</p>` };
}
