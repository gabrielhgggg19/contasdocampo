import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as pulv from '../src/calc/pulverizador.js';
import * as gesso from '../src/calc/gessagem.js';
import * as nitro from '../src/calc/nitrogenio.js';
import * as bushel from '../src/calc/bushel.js';
import * as arroba from '../src/calc/arroba.js';
import * as lot from '../src/calc/lotacao.js';
import * as gmd from '../src/calc/ganhopeso.js';
import * as custoA from '../src/calc/custoarroba.js';
const perto = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

test('pulverizador: 0,8 L/min, 6 km/h, 50 cm → 160 L/ha', () => {
  perto(pulv.calcula({ vazaoBico: 0.8, velocidade: 6, espacamento: 50 }).resultado.lHa, 160);
  assert.equal(pulv.calcula({ vazaoBico: 0.8, velocidade: 0, espacamento: 50 }).campo, 'velocidade');
});
test('gessagem: 40% argila anual → 2.000 kg/ha; perene ×75', () => {
  perto(gesso.calcula({ argila: 40, tipo: 'anual', areaHa: 1 }).resultado.kgHa, 2000);
  perto(gesso.calcula({ argila: 40, tipo: 'perene', areaHa: 2 }).resultado.totalKg, 6000);
  assert.equal(gesso.calcula({ argila: 120, tipo: 'anual', areaHa: 1 }).campo, 'argila');
});
test('nitrogênio: 90 kg N com ureia (45%) → 200 kg', () => {
  perto(nitro.calcula({ doseN: 90, fonte: 'ureia', areaHa: 1 }).resultado.kgHa, 200);
  perto(nitro.calcula({ doseN: 40, fonte: 'sulfato', areaHa: 1 }).resultado.kgHa, 200);
  assert.equal(nitro.calcula({ doseN: 90, fonte: 'xyz', areaHa: 1 }).campo, 'fonte');
});
test('bushel: soja US$ 10/bu, câmbio 5,50 → R$ 121,25/saca', () => {
  perto(bushel.calcula({ precoBushel: 10, cambio: 5.5, grao: 'soja' }).resultado.reaisSaca, 121.25);
  perto(bushel.calcula({ precoBushel: 4, cambio: 5, grao: 'milho' }).resultado.reaisSaca, 47.24);
});
test('arroba: 540 kg a 50% → 18 @; 550 kg a 56% → 20,53 @ e valor', () => {
  perto(arroba.calcula({ pesoVivo: 540, rendimento: 50, preco: 300 }).resultado.arrobas, 18);
  const r = arroba.calcula({ pesoVivo: 550, rendimento: 56, preco: 400 });
  perto(r.resultado.arrobas, 20.53); perto(r.resultado.valor, 8213.33);
  assert.equal(arroba.calcula({ pesoVivo: 550, rendimento: 0, preco: 400 }).campo, 'rendimento');
});
test('lotação: 100 animais de 360 kg em 40 ha → 80 UA, 2 UA/ha', () => {
  const r = lot.calcula({ cabecas: 100, pesoMedio: 360, areaHa: 40 });
  perto(r.resultado.ua, 80); perto(r.resultado.uaHa, 2);
});
test('ganho de peso: 300→390 kg em 150 dias = 0,6 kg/dia; 90 dias até 444 kg', () => {
  const r = gmd.calcula({ pesoInicial: 300, pesoAtual: 390, dias: 150, pesoAlvo: 444 });
  perto(r.resultado.gmd, 0.6); perto(r.resultado.diasAbate, 90);
});
test('ganho de peso: perdeu peso → sem previsão, sem número negativo', () => {
  const r = gmd.calcula({ pesoInicial: 400, pesoAtual: 390, dias: 30, pesoAlvo: 500 });
  assert.equal(r.ok, true); assert.equal(r.resultado.diasAbate, null); assert.match(r.resumoHtml, /perdeu/i);
});
test('custo da arroba: 100 cab, +150 kg, 50%, R$ 150.000 → 500 @ e R$ 300/@', () => {
  const r = custoA.calcula({ cabecas: 100, ganhoKg: 150, rendimento: 50, custoTotal: 150000 });
  perto(r.resultado.arrobas, 500); perto(r.resultado.custoArroba, 300);
});
import * as frete from '../src/calc/frete.js';
test('frete: R$ 150/t → R$ 9/saca; preço 120 → líquido 111 (7,5%)', () => {
  const r = frete.calcula({ freteTon: 150, precoSaca: 120 });
  perto(r.resultado.freteSaca, 9); perto(r.resultado.liquido, 111); perto(r.resultado.pct, 7.5);
  assert.equal(frete.calcula({ freteTon: 0, precoSaca: 120 }).campo, 'freteTon');
});
