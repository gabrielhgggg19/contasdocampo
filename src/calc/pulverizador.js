import { exigePositivo, formata } from './util.js';
// Taxa de aplicação (L/ha) = 60.000 × vazão por bico (L/min) ÷ (velocidade km/h × espaçamento entre bicos cm).
export function calcula(e) {
  const f = exigePositivo(e, 'vazaoBico', 'a vazão média por bico') || exigePositivo(e, 'velocidade', 'a velocidade')
    || exigePositivo(e, 'espacamento', 'o espaçamento entre bicos');
  if (f) return f;
  const lHa = (60000 * e.vazaoBico) / (e.velocidade * e.espacamento);
  return { ok: true, resultado: { lHa }, resumo: `${formata(lHa, 0)} litros por hectare`,
    resumoHtml: `<p class="grande">${formata(lHa, 0)} L/ha</p><p>É o volume de calda que o pulverizador está aplicando. Compare com o volume pedido na bula.</p>` };
}
