import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sal from '../src/calc/salmineral.js';
import * as conf from '../src/calc/confinamento.js';
import * as leite from '../src/calc/leite.js';
import * as pren from '../src/calc/prenhez.js';
import * as rend from '../src/calc/rendimento.js';
import * as sil from '../src/calc/silagem.js';
const perto = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

test('sal mineral: 100 cab × 80 g × 30 dias → 240 kg, 9,6 sacos de 25 kg', () => {
  const r = sal.calcula({ cabecas: 100, consumoG: 80, dias: 30, saco: 25 });
  perto(r.resultado.totalKg, 240); perto(r.resultado.sacos, 9.6);
  assert.equal(sal.calcula({ cabecas: 0, consumoG: 80, dias: 30, saco: 25 }).campo, 'cabecas');
});
test('confinamento: 400 kg, 2,4% PV, 50% MS, R$ 0,80/kg → 19,2 kg MN, R$ 15,36/dia', () => {
  const r = conf.calcula({ pesoVivo: 400, consumoPv: 2.4, materiaSeca: 50, precoKg: 0.8, dias: 100, cabecas: 10 });
  perto(r.resultado.kgMs, 9.6); perto(r.resultado.kgMn, 19.2); perto(r.resultado.custoDia, 15.36);
  perto(r.resultado.custoTotal, 15360);
  assert.equal(conf.calcula({ pesoVivo: 400, consumoPv: 9, materiaSeca: 50, precoKg: 0.8, dias: 100, cabecas: 10 }).campo, 'consumoPv');
});
test('leite: 500 L/dia, custo R$ 30.000/mês, R$ 2,50/L → R$ 2,00/L e lucro R$ 7.500', () => {
  const r = leite.calcula({ litrosDia: 500, custoMes: 30000, precoLitro: 2.5 });
  perto(r.resultado.custoLitro, 2); perto(r.resultado.lucroMes, 7500);
});
test('prenhez: 200 vacas, 160 prenhes → 80%; 150 bezerros → 75% natalidade', () => {
  const r = pren.calcula({ vacas: 200, prenhes: 160, bezerros: 150 });
  perto(r.resultado.taxaPrenhez, 80); perto(r.resultado.natalidade, 75);
  assert.equal(pren.calcula({ vacas: 200, prenhes: 250, bezerros: 0 }).campo, 'prenhes');
  assert.equal(pren.calcula({ vacas: 200, prenhes: 160, bezerros: 0 }).resultado.natalidade, null);
});
test('rendimento: 540 kg vivo, carcaça 286,2 kg → 53%, 19,08 @', () => {
  const r = rend.calcula({ pesoVivo: 540, pesoCarcaca: 286.2 });
  perto(r.resultado.rendimento, 53); perto(r.resultado.arrobas, 19.08);
  assert.equal(rend.calcula({ pesoVivo: 540, pesoCarcaca: 600 }).campo, 'pesoCarcaca');
});
test('silagem: 50 cab × 25 kg × 120 dias, 15% perda, 40 t/ha → 176,47 t e 4,41 ha', () => {
  const r = sil.calcula({ cabecas: 50, consumoKg: 25, dias: 120, perdas: 15, produtividade: 40 });
  perto(r.resultado.toneladas, 176.47); perto(r.resultado.hectares, 4.41);
});
