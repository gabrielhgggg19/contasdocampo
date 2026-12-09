import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as calagem from '../src/calc/calagem.js';
import * as umidade from '../src/calc/umidade.js';
import * as alqueire from '../src/calc/alqueire.js';
import * as sementes from '../src/calc/sementes.js';
import * as tanque from '../src/calc/tanque.js';
import * as custo from '../src/calc/custo.js';
import * as perdas from '../src/calc/perdas.js';
import * as adubacao from '../src/calc/adubacao.js';
const perto = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('calagem: NC = (V2-V1)×T/PRNT (Embrapa)', () => {
  const r = calagem.calcula({ V1: 30, V2: 60, T: 8, PRNT: 80, areaHa: 10 });
  perto(r.resultado.ncTHa, 3); perto(r.resultado.totalT, 30);
});
test('calagem: V1 ≥ V2 → zero, não negativo', () => {
  const r = calagem.calcula({ V1: 70, V2: 60, T: 8, PRNT: 80, areaHa: 1 });
  assert.equal(r.ok, true); assert.equal(r.resultado.ncTHa, 0); assert.match(r.resumo, /não precisa/i);
});
test('calagem: PRNT zero e V fora de 0-100 dão erro', () => {
  assert.equal(calagem.calcula({ V1: 30, V2: 60, T: 8, PRNT: 0, areaHa: 1 }).campo, 'PRNT');
  assert.equal(calagem.calcula({ V1: 30, V2: 160, T: 8, PRNT: 80, areaHa: 1 }).campo, 'V2');
});
test('umidade: 10 t a 18% → 9.534,88 kg a 14%', () => {
  const r = umidade.calcula({ pesoKg: 10000, umidade: 18, umidadePadrao: 14, impureza: 1, impurezaPadrao: 1 });
  perto(r.resultado.pesoFinalKg, 9534.88);
});
test('umidade: abaixo do padrão não desconta; impureza acima desconta antes', () => {
  perto(umidade.calcula({ pesoKg: 1000, umidade: 12, umidadePadrao: 14, impureza: 0, impurezaPadrao: 1 }).resultado.pesoFinalKg, 1000);
  perto(umidade.calcula({ pesoKg: 1000, umidade: 14, umidadePadrao: 14, impureza: 3, impurezaPadrao: 1 }).resultado.pesoFinalKg, 980);
});
test('umidade: padrão 100 dá erro', () => {
  assert.equal(umidade.calcula({ pesoKg: 1000, umidade: 18, umidadePadrao: 100, impureza: 0, impurezaPadrao: 1 }).ok, false);
});
test('alqueire: 10 paulistas = 24,2 ha; inverso; tipo inválido', () => {
  perto(alqueire.calcula({ quantidade: 10, tipo: 'paulista', sentido: 'alq-ha' }).resultado.valor, 24.2);
  perto(alqueire.calcula({ quantidade: 48.4, tipo: 'mineiro', sentido: 'ha-alq' }).resultado.valor, 10);
  assert.equal(alqueire.calcula({ quantidade: 1, tipo: 'xyz', sentido: 'alq-ha' }).campo, 'tipo');
});
test('sementes: 300 mil pl/ha, 0,5 m, 80% → 18,75 sem/m; kg/ha com PMS', () => {
  const r = sementes.calcula({ populacaoHa: 300000, espacamentoCm: 50, germinacao: 80, pms: 160 });
  perto(r.resultado.sementesMetro, 18.75); perto(r.resultado.kgHa, 60);
});
test('sementes: germinação 0 dá erro', () => {
  assert.equal(sementes.calcula({ populacaoHa: 300000, espacamentoCm: 50, germinacao: 0, pms: 160 }).campo, 'germinacao');
});
test('tanque: 0,5 L/ha, 2000 L, 100 L/ha → 10 L e 20 ha', () => {
  const r = tanque.calcula({ dose: 0.5, capacidade: 2000, volumeCalda: 100 });
  perto(r.resultado.produto, 10); perto(r.resultado.haPorTanque, 20);
  assert.equal(tanque.calcula({ dose: 0.5, capacidade: 2000, volumeCalda: 0 }).campo, 'volumeCalda');
});
test('custo: 5400/ha, 60 sc, R$120 → 90/sc, 45 sc, lucro 1800', () => {
  const r = custo.calcula({ custoHa: 5400, scHa: 60, precoSaca: 120 });
  perto(r.resultado.custoPorSaca, 90); perto(r.resultado.scEquilibrio, 45); perto(r.resultado.lucroHa, 1800);
  assert.equal(custo.calcula({ custoHa: 5400, scHa: 0, precoSaca: 120 }).campo, 'scHa');
});
test('custo: prejuízo aparece negativo e avisado', () => {
  const r = custo.calcula({ custoHa: 9000, scHa: 60, precoSaca: 120 });
  perto(r.resultado.lucroHa, -1800); assert.match(r.resumoHtml, /prejuízo/i);
});
test('perdas: 80 grãos em 2 m², 100 grãos = 15,6 g → ~1,04 sc/ha', () => {
  const r = perdas.calcula({ graos: 80, areaM2: 2, peso100: 15.6 });
  perto(r.resultado.scHa, 1.04); perto(r.resultado.kgHa, 62.4);
  assert.equal(perdas.calcula({ graos: 80, areaM2: 0, peso100: 15.6 }).campo, 'areaM2');
});
test('perdas: zero grãos é válido (sem perda)', () => {
  assert.equal(perdas.calcula({ graos: 0, areaM2: 2, peso100: 15.6 }).resultado.scHa, 0);
});
test('adubação: 80 kg P2O5 com 20% → 400 kg/ha; pega o maior e mostra sobra', () => {
  const r = adubacao.calcula({ necN: 0, necP: 80, necK: 60, teorN: 4, teorP: 20, teorK: 20, areaHa: 1 });
  perto(r.resultado.doseKgHa, 400); perto(r.resultado.fornecidoK, 80);
  assert.equal(adubacao.calcula({ necN: 0, necP: 80, necK: 0, teorN: 0, teorP: 0, teorK: 0, areaHa: 1 }).campo, 'teorP');
});
