import { exigePositivo, erro, formata } from './util.js';
// Rendimento = peso da carcaça ÷ peso vivo × 100; arrobas = carcaça ÷ 15.
export function calcula(e) {
  const f = exigePositivo(e, 'pesoVivo', 'o peso vivo') || exigePositivo(e, 'pesoCarcaca', 'o peso da carcaça');
  if (f) return f;
  if (e.pesoCarcaca >= e.pesoVivo) return erro('pesoCarcaca', 'A carcaça precisa pesar menos que o animal vivo.');
  const rendimento = e.pesoCarcaca / e.pesoVivo * 100;
  const arrobas = e.pesoCarcaca / 15;
  return { ok: true, resultado: { rendimento, arrobas }, resumo: `${formata(rendimento, 1)}% de rendimento`,
    resumoHtml: `<p class="grande">${formata(rendimento, 1)}% de rendimento</p><p>A carcaça tem ${formata(arrobas, 2)} arrobas. Boi gordo bem terminado costuma render de 52% a 56%.</p>` };
}
