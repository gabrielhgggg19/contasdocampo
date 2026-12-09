// Gera o site estático em dist/ a partir de src/.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'src', DIST = 'dist';
const site = JSON.parse(readFileSync(join(SRC, 'site.json'), 'utf8'));
const lerPasta = (p) => existsSync(p)
  ? readdirSync(p).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(join(p, f), 'utf8')))
  : [];
export const ferramentas = lerPasta(join(SRC, 'tools')).sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99));
const paginas = lerPasta(join(SRC, 'pages'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (slug) => `${site.url}/${slug ? slug + '/' : ''}`;

const LOGO = `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path fill="#86EFAC" d="M12 2c-3 4-3 8 0 11 3-3 3-7 0-11Z"/><path fill="#4ADE80" d="M5 9c0 4 3 6 6.5 6.5C11 12 9 9.5 5 9Zm14 0c-4 .5-6 3-6.5 6.5C16 15 19 13 19 9Z"/><rect x="11.3" y="12" width="1.4" height="10" rx=".7" fill="#DCFCE7"/></svg>`;

function layout({ titulo, descricao, slug, corpo, jsonld = [], hero = '' }) {
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${url(slug)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta name="theme-color" content="#14532D">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700;800&display=swap">
<link rel="stylesheet" href="/assets/style.css">
${ld}
</head>
<body>
<header class="topo"><div class="wrap">
<a class="marca" href="/">${LOGO}${esc(site.nome)}</a>
<nav aria-label="Principal"><a href="/#ferramentas">Calculadoras</a> <a href="/sobre/">Sobre</a></nav>
</div></header>
${hero}
<main class="wrap">
${corpo}
</main>
<footer><div class="wrap">
<p>${esc(site.nome)} — ${esc(site.slogan)}. Resultados são estimativas; confirme com um agrônomo.</p>
<p><a href="/sobre/">Sobre</a><a href="/privacidade/">Privacidade</a><a href="/contato/">Contato</a></p>
<p>© ${site.ano} ${esc(site.nome)}</p>
</div></footer>
<script type="module" src="/assets/app.js"></script>
</body>
</html>
`;
}

function campoHtml(c) {
  const id = `f-${c.id}`;
  const un = c.unidade ? ` <span class="un">(${esc(c.unidade)})</span>` : '';
  const ajuda = c.ajuda ? `<div class="ajuda" id="${id}-a">${esc(c.ajuda)}</div>` : '';
  const desc = c.ajuda ? ` aria-describedby="${id}-a"` : '';
  const ctrl = c.opcoes
    ? `<select id="${id}" name="${c.id}"${desc}>${c.opcoes.map((o) => `<option value="${esc(o.valor)}"${o.valor === c.padrao ? ' selected' : ''}>${esc(o.rotulo)}</option>`).join('')}</select>`
    : `<input id="${id}" name="${c.id}" type="text" inputmode="decimal" autocomplete="off"${c.padrao !== undefined ? ` value="${esc(String(c.padrao).replace('.', ','))}"` : ''}${desc}>`;
  return `<div class="campo${c.largo ? ' full' : ''}"><label for="${id}">${esc(c.rotulo)}${un}</label>${ctrl}${ajuda}<div class="msg" aria-live="polite"></div></div>`;
}

function paginaFerramenta(t) {
  const relacionadas = ferramentas.filter((x) => x.slug !== t.slug).slice(0, 4);
  const faq = (t.faq || []);
  const corpo = `
<p class="migalha"><a href="/">Início</a> › ${esc(t.h1)}</p>
<h1>${esc(t.h1)}</h1>
<p class="lead">${esc(t.descricao)}</p>
<section class="card" aria-label="Calculadora">
<form class="calc" data-calc="${esc(t.calc)}" data-saida="res" novalidate>
${t.campos.map(campoHtml).join('\n')}
<div class="full"><button class="calcular" type="submit">Calcular</button></div>
</form>
<div id="res" class="resultado" tabindex="-1" aria-live="polite"></div>
${t.alerta ? `<p class="aviso">${esc(t.alerta)}</p>` : ''}
</section>
<h2>Exemplo resolvido</h2>
${t.exemplo.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<h2>Como o cálculo funciona</h2>
${t.explicacao.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${faq.length ? `<h2>Perguntas frequentes</h2>\n${faq.map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('\n')}` : ''}
<p class="fonte"><strong>Fonte:</strong> ${t.fontes.map((f) => `<a href="${esc(f.url)}" rel="noopener" target="_blank">${esc(f.nome)}</a>`).join('; ')}.</p>
<p class="aviso">Resultado estimado, com base nas fórmulas da fonte citada. Para decisões na lavoura, confirme com um engenheiro agrônomo.</p>
<h2>Outras calculadoras</h2>
<ul class="lista">${relacionadas.map(cartao).join('')}</ul>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.h1, description: t.descricao, url: url(t.slug), applicationCategory: 'UtilitiesApplication', operatingSystem: 'Qualquer', inLanguage: 'pt-BR', offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: url('') },
      { '@type': 'ListItem', position: 2, name: t.h1, item: url(t.slug) }] },
  ];
  return layout({ titulo: t.titulo, descricao: t.descricao, slug: t.slug, corpo, jsonld });
}

const IC = {
  produtividade: '<path d="M7 21h10l1-11H6l1 11Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  calagem: '<path d="M3 20h18"/><path d="M6 20l3-9h6l3 9"/><path d="M10 11V6h4v5"/>',
  umidade: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z"/>',
  alqueire: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 12h16M12 4v16"/>',
  sementes: '<path d="M12 21v-8"/><path d="M12 13c-4 0-6-3-6-7 4 0 6 3 6 7Zm0 0c4 0 6-3 6-7-4 0-6 3-6 7Z"/>',
  tanque: '<rect x="5" y="7" width="14" height="13" rx="3"/><path d="M9 7V4h6v3M5 13h14"/>',
  custo: '<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5v11"/>',
  perdas: '<circle cx="7" cy="15" r="2"/><circle cx="13" cy="18" r="2"/><circle cx="17" cy="13" r="2"/><path d="M4 8h16"/>',
  adubacao: '<path d="M6 8h12l-1.5 12h-9L6 8Z"/><path d="M8 8V5h8v3M9.5 13h5"/>',
};
const icone = (calc) => `<svg class="ic" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[calc] || ''}</svg>`;
const cartao = (t) => `<li><a class="ferr" href="/${t.slug}/">${icone(t.calc)}<span class="txt"><strong>${esc(t.h1)}</strong><span>${esc(t.resumoCurto)}</span></span></a></li>`;

function paginaInicial() {
  const corpo = `
<h2 id="ferramentas">Escolha a conta que você quer fazer</h2>
<ul class="lista">${ferramentas.map(cartao).join('')}</ul>`;
  const hero = `<section class="hero"><div class="wrap">
<h1>As contas da lavoura, feitas na hora</h1>
<p>Calcário, adubo, sementes, umidade, custo da saca. Digite os números da sua roça e veja o resultado, com a fórmula e a fonte explicadas.</p>
<ul class="selos"><li>Grátis e sem cadastro</li><li>Fórmulas da Embrapa e de órgãos oficiais</li><li>Feito para usar no celular</li></ul>
</div></section>`;
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.nome, url: url(''), inLanguage: 'pt-BR' }];
  return layout({ hero, titulo: `${site.nome} — ${site.slogan}`, descricao: 'Calculadoras agrícolas grátis: calagem, adubação, sacas por hectare, desconto por umidade, alqueire, sementes por metro e mais.', slug: '', corpo, jsonld });
}

function paginaSimples(p) {
  const corpo = `<h1>${esc(p.h1)}</h1>\n${p.paragrafos.map((x) => `<p>${esc(x).replace(/\{site\}/g, esc(site.nome)).replace(/\{email\}/g, site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : 'o e-mail que será publicado aqui em breve').replace(/\{link:(https:\/\/[^|}]+)\|([^}]+)\}/g, '<a href="$1" rel="noopener" target="_blank">$2</a>')}</p>`).join('\n')}`;
  return layout({ titulo: `${p.h1} — ${site.nome}`, descricao: p.descricao.replace(/\{site\}/g, site.nome), slug: p.slug, corpo });
}

export function build(opcoes = {}) {
  if (opcoes.url) site.url = opcoes.url;
  if (opcoes.producao && /exemplo/.test(site.url)) throw new Error('Configure o domínio real em src/site.json antes de publicar.');
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  cpSync(join(SRC, 'assets'), join(DIST, 'assets'), { recursive: true });
  cpSync(join(SRC, 'calc'), join(DIST, 'calc'), { recursive: true });
  cpSync(join(SRC, 'static'), DIST, { recursive: true });
  const escrever = (slug, html) => {
    const pasta = slug ? join(DIST, slug) : DIST;
    mkdirSync(pasta, { recursive: true });
    writeFileSync(join(pasta, 'index.html'), html);
  };
  escrever('', paginaInicial());
  for (const t of ferramentas) escrever(t.slug, paginaFerramenta(t));
  for (const p of paginas) escrever(p.slug, paginaSimples(p));
  const slugs = ['', ...ferramentas.map((t) => t.slug), ...paginas.map((p) => p.slug)];
  writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${slugs.map((s) => `<url><loc>${url(s)}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  return slugs;
}

if (process.argv[1] && process.argv[1].endsWith('build.mjs')) {
  const s = build({ producao: process.argv.includes('--producao') });
  console.log(`build ok: ${s.length} páginas`);
}
