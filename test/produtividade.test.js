import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcula } from '../src/calc/produtividade.js';
test('360 t em 100 ha = 60 sc/ha', () => {
  const r = calcula({ producaoKg: 360000, areaHa: 100 });
  assert.equal(r.ok, true);
  assert.equal(r.resultado.scHa, 60);
  assert.equal(r.resultado.kgHa, 3600);
});
test('área zero ou vazia dá erro no campo', () => {
  assert.equal(calcula({ producaoKg: 1000, areaHa: 0 }).campo, 'areaHa');
  assert.equal(calcula({ producaoKg: null, areaHa: 10 }).campo, 'producaoKg');
});
