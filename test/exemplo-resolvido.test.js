// Confere se a calculadora dá o mesmo resultado do "Exemplo resolvido" escrito em cada página.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// valores na ordem dos campos da página; depois, o que o texto do exemplo diz que dá
const CASOS = {
  'calculadora-adubacao-npk': [[0, 80, 60, 4, 20, 20, 1], ['400', '16', '80']],
  'conversor-alqueire-hectare': [[10, 'paulista', 'alq-ha'], ['24,2']],
  'arroba-do-boi': [[550, 52, 400], ['19,07', '286', '7.626,67']],
  'bushel-para-saca': [[10, 5.5, 'soja'], ['121,25']],
  'calculadora-de-calagem': [[30, 60, 8, 80, 10], ['3,00', '30']],
  'custo-diaria-confinamento': [[400, 2.4, 50, 0.8, 100, 10], ['15,36', '9,6', '19,2', '15.360']],
  'custo-por-saca': [[5400, 60, 120], ['90', '45', '1.800']],
  'custo-da-arroba-produzida': [[100, 150, 50, 150000], ['300', '500']],
  'frete-por-saca': [[150, 120], ['9,00', '111', '7,5']],
  'ganho-de-peso-gmd': [[300, 390, 150, 540], ['0,6', '250']],
  'calculadora-de-gessagem': [[40, 'anual', 1], ['2.000']],
  'custo-do-litro-de-leite': [[500, 30000, 2.5], ['2,00', '7.500']],
  'lotacao-de-pasto': [[100, 360, 40], ['2', '80']],
  'calculadora-ureia-nitrogenio': [[90, 'ureia', 1], ['200', '4']],
  'perdas-na-colheita': [[80, 2, 15.6], ['1,04', '62,4']],
  'taxa-de-prenhez': [[200, 160, 150], ['80', '75']],
  'produtividade-sacas-por-hectare': [[360000, 100], ['60', '3.600']],
  'calibracao-pulverizador': [[0.8, 6, 50], ['160']],
  'rendimento-de-carcaca': [[540, 286.2], ['53', '19,08']],
  'calculadora-sal-mineral': [[100, 80, 30, 25], ['240', '10']],
  'calculadora-sementes-por-metro': [[300000, 50, 80, 160], ['18,75', '375.000', '60']],
  'calculadora-de-silagem': [[50, 25, 120, 15, 40], ['176,5', '4,4']],
  'calculadora-defensivo-por-tanque': [[0.5, 2000, 100], ['10', '20']],
  'desconto-umidade-graos': [[10000, 18, 14, 1, 1], ['9.534,88', '465', '4,65', '158,9']],
};
const ferramentas = fs.readdirSync('src/tools').map((f) => JSON.parse(fs.readFileSync(`src/tools/${f}`, 'utf8')));
const numeros = (s) => new Set((s.replace(/<[^>]+>/g, ' ').match(/\d[\d.]*(?:,\d+)?/g) ?? [])
  .map((n) => Number(n.replace(/\.(?=\d{3})/g, '').replace(/\.$/, '').replace(',', '.'))));

test('toda calculadora com exemplo resolvido está na lista', () => {
  assert.deepEqual(ferramentas.map((t) => t.slug).sort(), Object.keys(CASOS).sort());
});
for (const t of ferramentas) test(`exemplo resolvido: ${t.slug}`, async () => {
  const [valores, esperados] = CASOS[t.slug];
  const { calcula } = await import(`../src/calc/${t.calc}.js`);
  const r = calcula(Object.fromEntries(t.campos.map((c, i) => [c.id, valores[i]])));
  assert.ok(r.ok, r.msg);
  const deu = numeros(`${r.resumo} ${r.resumoHtml}`);
  // a tela arredonda alguns números que o texto mostra com mais casas: vale também o valor cheio da conta
  for (const v of Object.values(r.resultado)) if (typeof v === 'number') deu.add(Math.round(v * 100) / 100);
  for (const e of esperados) assert.ok([...numeros(e)].every((n) => deu.has(n)), `faltou ${e} em: ${r.resumo} | ${r.resumoHtml}`);
});
