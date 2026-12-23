// Gera o site estático em dist/ a partir de src/.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const CSS_V = createHash('md5').update(readFileSync(new URL('./src/assets/style.css', import.meta.url))).digest('hex').slice(0, 8);

const SRC = 'src', DIST = 'dist';
const site = JSON.parse(readFileSync(join(SRC, 'site.json'), 'utf8'));
const lerPasta = (p) => existsSync(p)
  ? readdirSync(p).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(join(p, f), 'utf8')))
  : [];
export const ferramentas = lerPasta(join(SRC, 'tools')).sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99));
const paginas = lerPasta(join(SRC, 'pages'));

export const SECOES = {
  lavoura: { nome: 'Lavoura', titulo: 'Calculadoras da lavoura', texto: 'Calagem, adubo, sementes, pulverização, colheita e venda dos grãos.' },
  pecuaria: { nome: 'Pecuária', titulo: 'Calculadoras da pecuária', texto: 'Arroba do boi, lotação de pasto, ganho de peso e custo da engorda.' },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (slug) => `${site.url}/${slug ? slug + '/' : ''}`;

const LOGO = `<svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#F5F8F2"/><circle cx="17" cy="18" r="6.5" fill="#1F6B35" opacity=".5"/><rect x="12" y="38" width="10" height="10" rx="3" fill="#1F6B35" opacity=".6"/><rect x="27" y="32" width="10" height="16" rx="3" fill="#1F6B35" opacity=".85"/><rect x="42" y="27" width="10" height="21" rx="3" fill="#1F6B35"/><path d="M47 28V12" stroke="#1F6B35" stroke-width="2.4" stroke-linecap="round"/><path d="M47 21C43 21 37.5 18 36.5 11.5C42.5 11.5 46.5 15 47 21Z" fill="#1F6B35"/><path d="M47 16C47.5 10 51.5 5.5 58.5 5.5C58 12 53 16 47 16Z" fill="#1F6B35"/><path d="M6 51Q32 43 58 51" stroke="#1F6B35" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M9 57.5Q32 51 55 57.5" stroke="#1F6B35" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".6"/></svg>`;


const MENU_IC = {
  lavoura: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V10"/><path d="M12 14c-4 0-6-3-6-7 4 0 6 3 6 7Z"/><path d="M12 11c0-4 2-7 6-7 0 4-2 7-6 7Z"/></svg>',
  pecuaria: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5c.5 3 2.5 4.5 5 4.5h8c2.5 0 4.5-1.5 5-4.5"/><path d="M8 9v7.5a4 4 0 0 0 8 0V9"/><circle cx="10.3" cy="13" r=".9" fill="currentColor" stroke="none"/><circle cx="13.7" cy="13" r=".9" fill="currentColor" stroke="none"/><path d="M11 17.5h2"/></svg>',
  sobre: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".8" fill="currentColor"/></svg>',
};
function menu(slug, secao) {
  const itens = [['lavoura', '/lavoura/', 'Lavoura'], ['pecuaria', '/pecuaria/', 'Pecuária'], ['sobre', '/sobre/', 'Sobre']];
  const s = String(slug || '');
  return itens.map(([k, href, txt]) => {
    const ativo = s === k || ferramentas.some((t) => t.slug === s && t.secao === k);
    return `<a href="${href}" class="nav-${k}"${ativo ? ' aria-current="page"' : ''}><span class="nav-ic">${MENU_IC[k]}</span><span class="nav-tx">${txt}</span></a>`;
  }).join('');
}

const REDES = [
  ['Facebook', 'https://www.facebook.com/contasdocampo', '<path fill="currentColor" stroke="none" d="M9.1 23.7v-8H6.6V12h2.5v-1.6c0-4.1 1.8-6 5.9-6 .8 0 2.1.2 2.6.3V8c-.3 0-.8-.1-1.4-.1-2 0-2.7.7-2.7 2.7V12h3.9l-.7 3.7h-3.2V24C19.4 23.2 24 18.2 24 12 24 5.4 18.6 0 12 0S0 5.4 0 12c0 5.6 3.9 10.4 9.1 11.7Z"/>'],
  ['Instagram', 'https://www.instagram.com/contasdocampo.com.br/', '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="16.9" cy="7.1" r="1" fill="currentColor" stroke="none"/>'],
];
const redesHtml = (cls) => `<div class="${cls}">${REDES.map(([n, u, d]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${n} do Contas do Campo" class="rede rede-${n.toLowerCase()}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${d}</svg><span>${n === 'Instagram' ? '@contasdocampo.com.br' : 'Contas do Campo'}</span></a>`).join('')}</div>`;

function layout({ titulo, descricao, slug, corpo, jsonld = [], hero = '', secao = 'lavoura', head = '' }) {
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5FLSJGXN"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<meta charset="utf-8">
<meta name="google-adsense-account" content="ca-pub-8267080959261927">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8267080959261927" crossorigin="anonymous"></script>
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&text=0123456789&display=swap">
<link rel="stylesheet" href="/assets/style.css?v=${CSS_V}">
${head}${ld}
</head>
<body class="sec-${secao}">
<header class="topo"><div class="wrap">
<a class="marca" href="/">${LOGO}${esc(site.nome)}</a>
<nav aria-label="Principal">${menu(slug, secao)}</nav>
${redesHtml('redes-topo')}
</div></header>
${hero}
<main class="wrap">
${corpo}
</main>
<footer><div class="wrap rodape-grid"><div class="rodape-txt">
<p>${esc(site.nome)} — ${esc(site.slogan)}. Resultados são estimativas; confirme com um agrônomo.</p>
<p><a href="/sobre/">Sobre</a><a href="/privacidade/">Privacidade</a><a href="/termos/">Termos de uso</a><a href="/contato/">Contato</a></p>
<p>© ${site.ano} ${esc(site.nome)}</p></div>
<div class="rodape-redes">
${redesHtml('redes-rodape')}</div>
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
  return `<div class="campo${c.largo ? ' full' : ''}"><label for="${id}">${esc(c.rotulo)}${un}</label>${ctrl}<div class="rodape">${ajuda}<div class="msg" aria-live="polite"></div></div></div>`;
}

const CANAL_YT = 'https://www.youtube.com/@contasdocampo/shorts';
// Short do canal sobre o mesmo assunto (só vídeos já publicados) ou um link discreto para o canal.
function videoHtml(t) {
  if (!t.video) return `<p class="yt-link"><a href="${CANAL_YT}" target="_blank" rel="noopener">Veja os vídeos no YouTube</a></p>`;
  return `<section class="video" aria-label="Vídeo">
<h2>Veja em vídeo</h2>
<div class="video-box"><iframe src="https://www.youtube-nocookie.com/embed/${esc(t.video.id)}" title="${esc(t.video.titulo)}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
<p class="yt-link"><a href="${CANAL_YT}" target="_blank" rel="noopener">Mais vídeos no YouTube</a></p>
</section>`;
}

function paginaFerramenta(t) {
  const relacionadas = ferramentas.filter((x) => x.slug !== t.slug && x.secao === t.secao).slice(0, 4);
  const sec = SECOES[t.secao];
  const faq = (t.faq || []);
  const daSecao = ferramentas.filter((x) => x.secao === t.secao);
  const outra = Object.entries(SECOES).find(([k]) => k !== t.secao);
  const lado = `<aside class="lado" aria-label="Calculadoras da ${sec.nome.toLowerCase()}">
<p class="lado-tit">Calculadoras da ${sec.nome.toLowerCase()}</p>
<ul>${daSecao.map((x) => `<li><a href="/${x.slug}/"${x.slug === t.slug ? ' aria-current="page"' : ''}>${icone(x.calc)}<span>${esc(x.h1)}</span></a></li>`).join('')}</ul>
${outra ? `<a class="lado-outra" href="/${outra[0]}/">Ver calculadoras da ${outra[1].nome.toLowerCase()}</a>` : ''}
</aside>`;
  const corpo = `<div class="pagina"><div class="principal">
<p class="migalha"><a href="/">Início</a> › <a href="/${t.secao}/">${sec.nome}</a> › ${esc(t.h1)}</p>
<h1>${esc(t.h1)}</h1>
<p class="lead">${esc(t.descricao)}</p>
<section class="card" aria-label="Calculadora">
<form class="calc" data-calc="${esc(t.calc)}" data-saida="res" data-titulo="${esc(t.h1)}"${t.faixa ? ` data-faixa="${esc(JSON.stringify(t.faixa))}"` : ''} novalidate>
${t.campos.map(campoHtml).join('\n')}
<div class="full"><button class="calcular" type="submit">Calcular</button></div>
</form>
<div id="res" class="resultado" tabindex="-1" aria-live="polite"></div>
${t.alerta ? `<p class="aviso">${esc(t.alerta)}</p>` : ''}
</section>
${videoHtml(t)}
<h2>Exemplo resolvido</h2>
${t.exemplo.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<h2>Como o cálculo funciona</h2>
${t.explicacao.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${faq.length ? `<h2>Perguntas frequentes</h2>\n${faq.map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('\n')}` : ''}
<p class="fonte"><strong>Fonte:</strong> ${t.fontes.map((f) => `<a href="${esc(f.url)}" rel="noopener" target="_blank">${esc(f.nome)}</a>`).join('; ')}.</p>
<p class="aviso">Resultado estimado, com base nas fórmulas da fonte citada. Para decisões na lavoura, confirme com um engenheiro agrônomo.</p>
<div class="so-cel"><h2>Outras calculadoras da ${sec.nome.toLowerCase()}</h2>
<ul class="lista">${relacionadas.map(cartao).join('')}</ul></div>
</div>${lado}</div>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.h1, description: t.descricao, url: url(t.slug), applicationCategory: 'UtilitiesApplication', operatingSystem: 'Qualquer', inLanguage: 'pt-BR', offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: url('') },
      { '@type': 'ListItem', position: 2, name: sec.nome, item: url(t.secao) },
      { '@type': 'ListItem', position: 3, name: t.h1, item: url(t.slug) }] },
  ];
  // metaDescricao: texto só para o Google e o compartilhamento; o da página continua em descricao.
  return layout({ titulo: t.titulo, descricao: t.metaDescricao ?? t.descricao, slug: t.slug, corpo, jsonld, secao: t.secao });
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
  pulverizador: '<path d="M3 8h18M6 8v3M10 8v3M14 8v3M18 8v3"/><path d="M6 14v2M10 14v3M14 14v2M18 14v3"/>',
  gessagem: '<path d="M4 20h16"/><path d="M4 16h16M4 12h16" stroke-dasharray="2 3"/>',
  nitrogenio: '<path d="M7 4h10l-1 16H8L7 4Z"/><path d="M10 9l4 6M14 9l-4 6"/>',
  bushel: '<path d="M4 7h16M4 17h16"/><path d="M8 4l-3 3 3 3M16 14l3 3-3 3"/>',
  salmineral: '<path d="M6 10h12l-1.5 10h-9Z"/><path d="M9 10V6h6v4"/><path d="M10 14h4"/>',
  confinamento: '<path d="M3 20h18"/><path d="M5 20V9l7-5 7 5v11"/><path d="M9 20v-6h6v6"/>',
  leite: '<path d="M9 3h6v3l2 3v12H7V9l2-3Z"/><path d="M7 13h10"/>',
  prenhez: '<circle cx="12" cy="12" r="8"/><path d="M8 12l3 3 5-6"/>',
  rendimento: '<path d="M4 20h16"/><path d="M6 20V10M12 20V4M18 20v-7"/>',
  silagem: '<path d="M5 20V8a7 4 0 0 1 14 0v12"/><path d="M3 20h18M5 12h14"/>',
  arroba: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M15 12v1.5a2 2 0 0 0 4 0V12"/>',
  lotacao: '<path d="M3 19h18"/><path d="M5 19v-6l4-3 4 3v6M15 19v-4l3-2 3 2"/>',
  ganhopeso: '<path d="M4 18l5-5 4 3 7-8"/><path d="M15 8h5v5"/>',
  custoarroba: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4 10h16M8 15h3"/>',
  frete: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  adubacao: '<path d="M6 8h12l-1.5 12h-9L6 8Z"/><path d="M8 8V5h8v3M9.5 13h5"/>',
};
const icone = (calc) => `<svg class="ic" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[calc] || ''}</svg>`;
const cartao = (t) => `<li data-busca="${esc(t.descricao)}"><a class="ferr" href="/${t.slug}/">${icone(t.calc)}<span class="txt"><strong>${esc(t.h1)}</strong><span>${esc(t.resumoCurto)}</span></span><svg class="seta" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>`;

const DESTAQUE = ['arroba-do-boi', 'lotacao-de-pasto', 'produtividade-sacas-por-hectare', 'conversor-alqueire-hectare'];
function paginaInicial() {
  const destaque = DESTAQUE.map((s) => ferramentas.find((t) => t.slug === s)).filter(Boolean);
  const corpo = `
<section class="destaque" id="destaque" aria-labelledby="destaque-tit">
<h2 id="destaque-tit">Mais procuradas</h2>
<ul class="lista">${destaque.map(cartao).join('')}</ul>
</section>
<p class="busca-vazia" id="busca-vazia" hidden>Nenhuma calculadora com esse nome. Tente outra palavra, como “boi”, “soja” ou “adubo”.</p>
${Object.entries(SECOES).map(([k, v]) => `<section class="sec-${k} bloco">
<a class="porta porta-${k}" href="/${k}/" id="${k}"><strong>${v.nome}</strong><span>${v.texto}</span><em>Ver as <span class="n">${ferramentas.filter((t) => t.secao === k).length}</span> calculadoras</em></a>
<ul class="lista">${ferramentas.filter((t) => t.secao === k).map(cartao).join('')}</ul></section>`).join('\n')}`;
  const hero = `<section class="hero hero-foto"><div class="wrap">
<h1>As contas do campo, feitas na hora</h1>
<p>Para a lavoura e para o gado. Digite os números da sua propriedade e veja o resultado, com a fórmula e a fonte explicadas.</p>
<form class="busca" role="search" onsubmit="return false"><label for="busca">Qual conta você quer fazer?</label>
<input id="busca" type="search" placeholder="Ex.: arroba, calcário, alqueire" autocomplete="off" enterkeyhint="search"></form>
<ul class="selos"><li>Grátis e sem cadastro</li><li>Fórmulas da Embrapa e de órgãos oficiais</li><li>Feito para usar no celular</li></ul>
</div></section>`;
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.nome, url: url(''), inLanguage: 'pt-BR' }];
  return layout({ hero, titulo: `${site.nome} — ${site.slogan}`, descricao: 'Calculadoras grátis para lavoura e pecuária: calagem, adubação, sacas por hectare, umidade, arroba do boi, lotação de pasto e mais.', slug: '', corpo, jsonld, head: '<link rel="preload" as="image" href="/inicio.webp" type="image/webp">\n' });
}

function paginaSecao(k) {
  const v = SECOES[k];
  const lista = ferramentas.filter((t) => t.secao === k);
  const hero = `<section class="hero"><div class="wrap"><p class="migalha-hero"><a href="/">Início</a> › ${v.nome}</p><h1>${v.titulo}</h1><p>${v.texto}</p></div></section>`;
  const corpo = `<h2>Escolha a calculadora</h2>\n<ul class="lista">${lista.map(cartao).join('')}</ul>`;
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Início', item: url('') }, { '@type': 'ListItem', position: 2, name: v.nome, item: url(k) }] }];
  return layout({ hero, titulo: `${v.titulo} grátis — ${site.nome}`, descricao: `${v.titulo} grátis e sem cadastro: ${v.texto} Fórmulas de fontes oficiais, explicadas passo a passo.`, slug: k, corpo, jsonld, secao: k });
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
  for (const k of Object.keys(SECOES)) escrever(k, paginaSecao(k));
  for (const p of paginas) escrever(p.slug, paginaSimples(p));
  const slugs = ['', ...Object.keys(SECOES), ...ferramentas.map((t) => t.slug), ...paginas.map((p) => p.slug)];
  writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${slugs.map((s) => `<url><loc>${url(s)}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  return slugs;
}

if (process.argv[1] && process.argv[1].endsWith('build.mjs')) {
  const s = build({ producao: process.argv.includes('--producao') });
  console.log(`build ok: ${s.length} páginas`);
}
