import { exigePositivo, exigeFaixa, formata } from './util.js';
// Arrobas = peso vivo × rendimento de carcaça (%) ÷ 15 kg (Embrapa Gado de Corte).
export function calcula(e) {
  const f = exigePositivo(e, 'pesoVivo', 'o peso vivo') || exigeFaixa(e, 'rendimento', 'o rendimento de carcaça', 30, 70)
    || exigeFaixa(e, 'preco', 'o preço da arroba', 0);
  if (f) return f;
  const carcaca = e.pesoVivo * e.rendimento / 100;
  const arrobas = carcaca / 15;
  const valor = arrobas * e.preco;
  return { ok: true, resultado: { carcaca, arrobas, valor }, resumo: `${formata(arrobas, 2)} arrobas`,
    resumoHtml: `<p class="grande">${formata(arrobas, 2)} @</p><p>Carcaça estimada: ${formata(carcaca, 1)} kg${e.preco > 0 ? ` · Valor: R$ ${formata(valor)}` : ''}</p>` };
}
