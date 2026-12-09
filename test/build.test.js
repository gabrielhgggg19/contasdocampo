import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
const await_import_fs = () => ({ readdirSync });
import { build } from '../build.mjs';
const slugs = build();
const arq = (s) => `dist/${s ? s + '/' : ''}index.html`;
const html = Object.fromEntries(slugs.map((s) => [s, readFileSync(arq(s), 'utf8')]));
test('cada página tem title único, description, canonical e um só h1', () => {
  const titulos = new Set();
  for (const [s, h] of Object.entries(html)) {
    const t = h.match(/<title>(.*?)<\/title>/)?.[1];
    assert.ok(t, `sem title em /${s}`); assert.ok(!titulos.has(t), `title repetido: ${t}`); titulos.add(t);
    assert.match(h, /<meta name="description" content=".{50,}">/, `/${s}`);
    assert.match(h, /<link rel="canonical" href="https?:\/\/[^"]+\/">/, `/${s}`);
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, `/${s}`);
  }
});
test('JSON-LD válido e ferramentas com WebApplication + BreadcrumbList', () => {
  for (const [s, h] of Object.entries(html)) {
    const blocos = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    if (s.startsWith('calculadora') || s.includes('-')) {
      if (['sobre', 'privacidade', 'contato'].includes(s)) continue;
      const tipos = blocos.map((b) => b['@type']);
      assert.ok(tipos.includes('WebApplication') && tipos.includes('BreadcrumbList'), `/${s}: ${tipos}`);
    }
  }
});
test('sitemap lista todas as páginas e robots aponta o sitemap', () => {
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  for (const s of slugs) assert.ok(sm.includes(`/${s ? s + '/' : ''}</loc>`), `sitemap sem /${s}`);
  assert.match(readFileSync('dist/robots.txt', 'utf8'), /Sitemap: .*sitemap\.xml/);
});
test('favicon existe e está ligado nas páginas', () => {
  assert.ok(existsSync('dist/favicon.svg'));
  for (const h of Object.values(html)) assert.match(h, /rel="icon"/);
});
test('nenhuma página com placeholder esquecido de e-mail', () => {
  for (const [s, h] of Object.entries(html)) assert.ok(!h.includes('CONTATO_EMAIL'), `/${s}`);
});
test('REVISÃO: build de produção recusa domínio de exemplo', () => {
  assert.throws(() => build({ producao: true, url: 'https://www.exemplo.com.br' }), /domínio/);
});
test('REVISÃO: exemplo de perdas coerente com o veredito da calculadora (1,04 > 1)', () => {
  const t = JSON.parse(readFileSync('src/tools/perdas.json', 'utf8'));
  assert.ok(!t.exemplo.join(' ').includes('limite do tolerável'));
  assert.match(t.exemplo.join(' '), /acima/i);
});
test('REVISÃO: privacidade com aviso exigido pelo AdSense e links', () => {
  const h = readFileSync('dist/privacidade/index.html', 'utf8');
  assert.match(h, /fornecedores terceiros, incluindo o Google/);
  assert.match(h, /href="https:\/\/adssettings\.google\.com/);
  assert.match(h, /href="https:\/\/policies\.google\.com\/technologies\/ads/);
});
test('SEÇÕES: toda ferramenta tem seção válida e as páginas /lavoura/ e /pecuaria/ existem', () => {
  const { readdirSync } = await_import_fs();
  for (const f of readdirSync('src/tools')) {
    const t = JSON.parse(readFileSync('src/tools/' + f, 'utf8'));
    assert.ok(['lavoura', 'pecuaria'].includes(t.secao), `${f} sem seção`);
  }
  assert.ok(existsSync('dist/lavoura/index.html')); assert.ok(existsSync('dist/pecuaria/index.html'));
  assert.match(readFileSync('dist/pecuaria/index.html', 'utf8'), /class="sec-pecuaria"/);
  assert.match(readFileSync('dist/arroba-do-boi/index.html', 'utf8'), /class="sec-pecuaria"/);
});
test('TERMOS: página de termos existe e está no rodapé', () => {
  assert.ok(existsSync('dist/termos/index.html'));
  assert.match(readFileSync('dist/index.html', 'utf8'), /href="\/termos\/"/);
});
