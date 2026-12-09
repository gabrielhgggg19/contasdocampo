import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNumero, formata, erro } from '../src/calc/util.js';
test('parseNumero aceita vírgula e ponto', () => {
  assert.equal(parseNumero('3,5'), 3.5);
  assert.equal(parseNumero('3.5'), 3.5);
  assert.equal(parseNumero('1.234,5'), 1234.5);
  assert.equal(parseNumero(' 60 '), 60);
});
test('parseNumero rejeita vazio e texto', () => {
  assert.equal(parseNumero(''), null);
  assert.equal(parseNumero('abc'), null);
  assert.equal(parseNumero(undefined), null);
});
test('formata em pt-BR', () => {
  assert.equal(formata(1234.5), '1.234,50');
  assert.equal(formata(3, 0), '3');
});
test('erro', () => { assert.deepEqual(erro('a', 'b'), { ok: false, campo: 'a', msg: 'b' }); });
test('ponto de milhar sem vírgula (padrão brasileiro)', () => {
  assert.equal(parseNumero('360.000'), 360000);
  assert.equal(parseNumero('1.234.567'), 1234567);
  assert.equal(parseNumero('1.500'), 1500);
  assert.equal(parseNumero('3.5'), 3.5);
  assert.equal(parseNumero('0.25'), 0.25);
});
test('REVISÃO: número começando com zero nunca é milhar', () => {
  assert.equal(parseNumero('0.500'), 0.5);
  assert.equal(parseNumero('0.250'), 0.25);
});
