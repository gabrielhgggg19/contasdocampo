import { exigePositivo, exigeFaixa, formata } from './util.js';
// Sementes/m = população/ha × espaçamento(m) / 10.000 ÷ (germinação/100); kg/ha = sementes/ha × PMS / 1.000.000.
export function calcula(e) {
  const f = exigePositivo(e, 'populacaoHa', 'a população de plantas')
    || exigePositivo(e, 'espacamentoCm', 'o espaçamento entre linhas')
    || exigeFaixa(e, 'germinacao', 'a germinação', 1, 100)
    || exigePositivo(e, 'pms', 'o peso de mil sementes');
  if (f) return f;
  const plantasMetro = (e.populacaoHa * (e.espacamentoCm / 100)) / 10000;
  const sementesMetro = plantasMetro / (e.germinacao / 100);
  const sementesHa = e.populacaoHa / (e.germinacao / 100);
  const kgHa = (sementesHa * e.pms) / 1e6;
  return { ok: true, resultado: { plantasMetro, sementesMetro, sementesHa, kgHa },
    resumo: `${formata(sementesMetro, 1)} sementes por metro`,
    resumoHtml: `<p class="grande">${formata(sementesMetro, 1)} sementes/metro</p><p>${formata(plantasMetro, 1)} plantas/metro esperadas · ${formata(kgHa, 1)} kg de sementes por hectare</p>` };
}
