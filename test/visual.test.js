import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { build, ferramentas, GRUPOS } from '../build.mjs';
import { calculosDe } from '../src/exemplos.mjs';
import { CONTAS } from '../src/calc/contas.js';
import { partes, semQuebra } from '../src/calc/mostra.js';
import { criaBusca } from '../src/assets/busca.js';
import * as CALC from '../src/calc/confinamento.js';
import { parseNumero } from '../src/calc/util.js';
const slugs = build({ destino: 'dist-visual' });
const html = Object.fromEntries(slugs.map((s) => [s, readFileSync(`dist-visual/${s ? s + '/' : ''}index.html`, 'utf8')]));

// "(60 − 30) × 8 ÷ 80 = 3 t/ha" → confere os dois lados
function confere(linha, onde) {
  if (!linha.includes(' = ')) return 0;
  const [esq, dir] = linha.replace(/^[^:=]*: /, '').split(' = ');
  const js = esq.replace(/[\d.,]+/g, (x) => { const v = parseNumero(x); assert.notEqual(v, null, `${onde}: ${x}`); return `(${v})`; }).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  assert.match(js, /^[\d.()*/\-\s e]+$/, `${onde}: ${js}`);
  const a = Function(`return ${js}`)();
  const m = dir.replace('R$ ', '').match(/^-?[\d.]+(,\d+)?/)[0];
  const b = parseNumero(m);
  const casas = m.includes(',') ? m.split(',')[1].length : 0;
  assert.ok(Math.abs(a - b) <= Math.max(10 ** -casas, Math.abs(b) * 0.002) + 1e-9, `${onde}: ${linha} (deu ${a})`);
  return 1;
}
test('a conta com os seus números fecha em todas as calculadoras', async () => {
  for (const t of ferramentas) {
    const { calcula } = await import(`../src/calc/${t.calc}.js`);
    const { entradas } = calculosDe(t);
    const variacoes = [entradas];
    for (const c of t.campos) {
      if (c.opcoes) for (const o of c.opcoes) variacoes.push({ ...entradas, [c.id]: o.valor });
      else for (const k of [0.37, 0.93, 1.07, 2.6]) variacoes.push({ ...entradas, [c.id]: Number(((entradas[c.id] || 5) * k).toFixed(2)) });
    }
    let n = 0;
    for (const e of variacoes) {
      const r = calcula(e);
      if (!r.ok) continue;
      for (const l of CONTAS[t.calc][1](e, r.resultado)) n += confere(l, t.calc);
    }
    assert.ok(n > 3, t.calc);
  }
});
test('resultado do exemplo aparece na página com o selo EXEMPLO', () => {
  for (const t of ferramentas) {
    const p = partes(calculosDe(t).r);
    assert.ok(p.num, t.slug);
    assert.ok(html[t.slug].includes(`data-estado="exemplo"><p class="selo">Exemplo</p><p class="num" style="--n:${p.num.length}">${p.num}</p>`), t.slug);
  }
});
test('toda calculadora está em um grupo e aparece pronta no HTML do início e da seção', () => {
  for (const t of ferramentas) {
    assert.ok(GRUPOS[t.secao].includes(t.grupo), t.slug);
    for (const s of ['', t.secao]) assert.ok(html[s].includes(`<a href="/${t.slug}/">`), `${t.slug} em /${s}`);
  }
});
test('links internos e arquivos citados existem', () => {
  for (const [s, h] of Object.entries(html)) {
    for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const c = u.split(/[?#]/)[0];
      assert.ok(existsSync(`dist-visual${c.endsWith('/') ? c + 'index.html' : c}`), `/${s} → ${u}`);
    }
  }
});
test('imagem de compartilhamento própria, 1200x630 e leve, em cada página', () => {
  for (const s of slugs) {
    const arq = `dist-visual/og/${s || 'inicio'}.jpg`;
    assert.ok(html[s].includes(`<meta property="og:image" content="https://www.contasdocampo.com.br/og/${s || 'inicio'}.jpg">`), s);
    assert.match(html[s], /name="twitter:card" content="summary_large_image"/);
    const b = readFileSync(arq);
    assert.ok(b.length < 200e3, arq);
    let i = 2; // marcador SOF do JPEG guarda altura e largura
    while (!(b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3)) i += 2 + b.readUInt16BE(i + 2);
    assert.deepEqual([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)], [1200, 630], arq);
  }
});
test('foto com crédito obrigatório leva o crédito na mesma página', () => {
  for (const [s, h] of Object.entries(html)) if (h.includes('/colheita.webp')) assert.match(h, /Roosevelt Pinheiro\/ABr.*CC BY 3\.0 BR/s, s);
});
test('anúncios, Analytics e verificação continuam em todas as páginas', () => {
  for (const [s, h] of Object.entries(html)) for (const c of ['GTM-5FLSJGXN', 'adsbygoogle.js?client=ca-pub-8267080959261927', 'google-adsense-account']) assert.ok(h.includes(c), `${c} em /${s}`);
});
test('busca com as palavras do produtor', () => {
  const busca = criaBusca(ferramentas.map((t) => ({ nome: t.h1, palavras: t.palavras, texto: t.resumoCurto, calc: t.calc })));
  const primeira = {
    veneno: 'tanque', 'quanto veneno por tanque': 'tanque', capim: 'lotacao', esterco: 'adubacao', 'ração': 'confinamento', racao: 'confinamento', raçao: 'confinamento',
    'quanto vale meu boi': 'arroba', aroba: 'arroba', cal: 'calagem', calcario: 'calagem', calcaro: 'calagem', alquere: 'alqueire', 'uréia': 'nitrogenio', uria: 'nitrogenio',
    silajem: 'silagem', sementi: 'sementes', veneo: 'tanque', jesso: 'gessagem', 'sau mineral': 'salmineral', leiti: 'leite', pulverizasao: 'pulverizador', 'vaca prenha': 'prenhez',
    frete: 'frete', dolar: 'bushel', npk: 'adubacao', '04-20-20': 'adubacao', engorda: 'ganhopeso', 'UMIDADE DO MILHO': 'umidade', adubo: 'adubacao',
  };
  for (const [q, calc] of Object.entries(primeira)) assert.equal(busca(q)[0]?.calc, calc, q);
  assert.ok(!busca('ração').some((x) => ['calagem', 'pulverizador'].includes(x.calc)));
  assert.deepEqual(busca('mandioca'), []);
  assert.equal(busca('  '), null);
});
test('contraste: 4,5:1 em texto e 3:1 em bordas', () => {
  const css = readFileSync('src/assets/style.css', 'utf8');
  const cor = (n) => css.match(new RegExp(`--${n}:(#[0-9A-Fa-f]{6})`))[1];
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const b = '#FFFFFF', claro = cor('claro');
  for (const [a, f] of [[cor('tinta'), b], [cor('apoio'), b], [cor('apoio'), claro], [cor('folha'), b], [cor('folha'), claro], [cor('couro'), b], [cor('mata'), claro], [cor('erro'), b], ['#5B6A61', b],
    [b, cor('zap')], [b, cor('mata')], [cor('tinta-brinco'), cor('brinco')], [cor('tinta-brinco'), cor('brinco-claro')]]) assert.ok(razao(a, f) >= 4.5, `texto ${a} em ${f}: ${razao(a, f).toFixed(2)}`);
  for (const [a, f] of [[cor('campo'), b], [cor('campo'), claro], [cor('brinco-esc'), b], [cor('brinco-esc'), claro], [cor('erro'), b], [cor('brinco'), cor('mata')]]) assert.ok(razao(a, f) >= 3, `borda ${a} em ${f}: ${razao(a, f).toFixed(2)}`);
});

test('aviso indica o profissional certo para o assunto da página', () => {
  for (const f of readdirSync('src/tools')) {
    const t = JSON.parse(readFileSync(`src/tools/${f}`, 'utf8'));
    const html = readFileSync(`dist-visual/${t.slug}/index.html`, 'utf8');
    const certo = t.secao === 'lavoura' ? 'engenheiro agrônomo' : t.slug === 'taxa-de-prenhez' ? 'médico-veterinário' : 'zootecnista';
    assert.ok(html.includes(`confirme com um ${certo}.`), t.slug);
    if (t.secao !== 'lavoura') assert.ok(!/agrônomo/.test(html), t.slug);
  }
});

test('confinamento: diz que é por animal e mostra o total do lote', () => {
  const conta = (cabecas, dias = 100) => CALC.calcula({ pesoVivo: 400, consumoPv: 2.4, materiaSeca: 50, precoKg: 0.8, dias, cabecas });
  const um = partes(conta(1)), cem = partes(conta(100));
  assert.equal(um.rotulo, 'por animal por dia');
  assert.equal(um.detalhes[0], 'Para 1 animal em 100 dias: R$ 1.536,00.');
  assert.equal(um.naBarra, undefined);
  assert.equal(cem.naBarra, 'Para 100 animais em 100 dias: R$ 153.600,00.');
});

test('CTC acima de 30 cmolc vira pergunta sobre a unidade, sem travar', () => {
  assert.match(html['calculadora-de-calagem'], /name="T"[^>]*data-duvida="30"/);
  assert.match(html['calculadora-de-calagem'], /id="f-T-d" hidden>CTC muito alta\. Sua análise está em mmolc\/dm³\?/);
});

test('brinco da página abre com o mesmo número do exemplo resolvido', () => {
  for (const t of ferramentas) {
    const p = partes(calculosDe(t).r);
    const lidos = (txt) => (txt.match(/\d[\d.]*(?:,\d+)?/g) ?? []).map((n) => parseNumero(n.replace(/\.$/, '')));
    const [valor] = lidos(p.num);
    const casas = (p.num.split(',')[1] ?? '').replace(/\D/g, '').length;
    assert.ok(t.exemplo.some((l) => lidos(l).some((n) => Math.abs(n - valor) <= 0.5 / 10 ** casas)), `${t.slug}: ${p.num}`);
  }
});

test('R$ não se separa do valor na quebra de linha', () => {
  assert.equal(semQuebra('Valor: R$ 7.626,67'), 'Valor: R$\u00a07.626,67');
});
