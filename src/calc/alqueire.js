import { exigePositivo, erro, formata } from './util.js';
// Hectares por alqueire (IBGE, Unidades agrárias não decimais; tabela de medidas do Incra).
export const TIPOS = { paulista: 2.42, mineiro: 4.84, norte: 2.7225, baiano: 9.68 };
const NOMES = { paulista: 'paulista', mineiro: 'mineiro/goiano', norte: 'do Norte', baiano: 'baiano' };
export function calcula(e) {
  const f = exigePositivo(e, 'quantidade', 'a quantidade');
  if (f) return f;
  const ha = TIPOS[e.tipo];
  if (!ha) return erro('tipo', 'Escolha o tipo de alqueire.');
  if (e.sentido === 'ha-alq') {
    const valor = e.quantidade / ha;
    return { ok: true, resultado: { valor }, resumo: `${formata(valor, 2)} alqueires ${NOMES[e.tipo]}`,
      resumoHtml: `<p class="grande">${formata(valor, 2)} alqueires ${NOMES[e.tipo]}</p><p>${formata(e.quantidade, 2)} ha = ${formata(e.quantidade * 10000, 0)} m²</p>` };
  }
  const valor = e.quantidade * ha;
  return { ok: true, resultado: { valor }, resumo: `${formata(valor, 2)} hectares`,
    resumoHtml: `<p class="grande">${formata(valor, 2)} hectares</p><p>${formata(valor * 10000, 0)} m² · 1 alqueire ${NOMES[e.tipo]} = ${formata(ha, 4).replace(/0+$/, '').replace(/,$/, '')} ha</p>` };
}
