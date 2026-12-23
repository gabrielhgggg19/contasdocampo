// Gera o site estático em dist/ a partir de src/.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { calculosDe, carregaCalculos } from './src/exemplos.mjs';
import { partes, semQuebra } from './src/calc/mostra.js';
import { CONTAS } from './src/calc/contas.js';

// Versão no endereço do CSS e dos scripts: quem tem o arquivo velho guardado baixa o novo.
const versao = (...arqs) => arqs.reduce((h, a) => h.update(readFileSync(new URL(a, import.meta.url), 'utf8').replace(/\r/g, '')), createHash('md5')).digest('hex').slice(0, 8);
const CSS_V = versao('./src/assets/style.css');
const JS_V = versao('./src/assets/app.js', './src/assets/busca.js', ...readdirSync(new URL('./src/calc/', import.meta.url)).filter((f) => f.endsWith('.js')).sort().map((f) => `./src/calc/${f}`));

const SRC = 'src';
let DIST = 'dist';
const site = JSON.parse(readFileSync(join(SRC, 'site.json'), 'utf8'));
const lerPasta = (p) => existsSync(p)
  ? readdirSync(p).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(join(p, f), 'utf8')))
  : [];
export const ferramentas = lerPasta(join(SRC, 'tools')).sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99));
const paginas = lerPasta(join(SRC, 'pages'));
await carregaCalculos(ferramentas);

export const SECOES = {
  lavoura: { nome: 'Lavoura', titulo: 'Calculadoras da lavoura', texto: 'Calagem, adubo, sementes, pulverização, colheita e venda dos grãos.' },
  pecuaria: { nome: 'Pecuária', titulo: 'Calculadoras da pecuária', texto: 'Arroba do boi, lotação de pasto, ganho de peso e custo da engorda.' },
};
// Ordem dos grupos nas listas (campo "grupo" de cada calculadora).
export const GRUPOS = {
  lavoura: ['Solo e adubo', 'Terra, plantio e pulverização', 'Colheita e venda'],
  pecuaria: ['Peso e venda', 'Pasto e cocho', 'Leite e cria'],
};
// Quem procurar para confirmar o resultado, conforme o assunto da página.
const confirmeCom = (t) => t.secao === 'lavoura' ? 'Para decisões na lavoura, confirme com um engenheiro agrônomo.'
  : `Para decisões sobre o rebanho, confirme com um ${t.slug === 'taxa-de-prenhez' ? 'médico-veterinário' : 'zootecnista'}.`;

// Unidades que o produtor pode trocar ao lado do número: [quanto vale na unidade da conta, nome].
const UNIDADES = {
  area: [['1', 'hectares'], ['2.42', 'alq. paulista'], ['4.84', 'alq. mineiro/goiano'], ['2.7225', 'alq. do Norte'], ['9.68', 'alq. baiano']],
  ctc: [['1', 'cmolc/dm³'], ['0.1', 'mmolc/dm³']],
};
const FOTOS = {
  pecuaria: { arq: 'boiada', w: 1000, h: 520, menor: 640, alt: 'Vaqueiro a cavalo tocando um lote de gado branco no pasto', credito: 'Foto: Juliana e Mariana Amorim, no Unsplash' },
  lavoura: { arq: 'colheita', w: 900, h: 398, menor: 600, alt: 'Colheitadeira amarela colhendo soja em Rondonópolis, Mato Grosso', credito: 'Foto recortada: <a href="https://commons.wikimedia.org/wiki/File:Ronodon%C3%B3polis_colheita_soja_(Roosevelt_Pinheiro)_28mar09.jpg" target="_blank" rel="noopener">Roosevelt Pinheiro/ABr</a>, <a href="https://creativecommons.org/licenses/by/3.0/br/" target="_blank" rel="noopener">CC BY 3.0 BR</a>' },
};
const fotoHtml = (k, sizes, extra) => { const f = FOTOS[k]; return `<img src="/${f.arq}.webp" srcset="/${f.arq}-${f.menor}.webp ${f.menor}w, /${f.arq}.webp ${f.w}w" sizes="${sizes}" width="${f.w}" height="${f.h}" alt="${f.alt}" ${extra}>`; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (slug) => `${site.url}/${slug ? slug + '/' : ''}`;

const LOGO = `<svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#F5F8F2"/><circle cx="17" cy="18" r="6.5" fill="#1F6B35" opacity=".5"/><rect x="12" y="38" width="10" height="10" rx="3" fill="#1F6B35" opacity=".6"/><rect x="27" y="32" width="10" height="16" rx="3" fill="#1F6B35" opacity=".85"/><rect x="42" y="27" width="10" height="21" rx="3" fill="#1F6B35"/><path d="M47 28V12" stroke="#1F6B35" stroke-width="2.4" stroke-linecap="round"/><path d="M47 21C43 21 37.5 18 36.5 11.5C42.5 11.5 46.5 15 47 21Z" fill="#1F6B35"/><path d="M47 16C47.5 10 51.5 5.5 58.5 5.5C58 12 53 16 47 16Z" fill="#1F6B35"/><path d="M6 51Q32 43 58 51" stroke="#1F6B35" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M9 57.5Q32 51 55 57.5" stroke="#1F6B35" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".6"/></svg>`;


function menu(slug) {
  const itens = [['lavoura', 'Lavoura'], ['pecuaria', 'Pecuária'], ['sobre', 'Sobre']];
  return itens.map(([k, txt]) => {
    const ativo = slug === k || ferramentas.some((t) => t.slug === slug && t.secao === k);
    return `<a href="/${k}/"${ativo ? ' aria-current="page"' : ''}>${txt}</a>`;
  }).join('');
}

const REDES = [
  ['Facebook', 'https://www.facebook.com/contasdocampo', '<path fill="currentColor" stroke="none" d="M9.1 23.7v-8H6.6V12h2.5v-1.6c0-4.1 1.8-6 5.9-6 .8 0 2.1.2 2.6.3V8c-.3 0-.8-.1-1.4-.1-2 0-2.7.7-2.7 2.7V12h3.9l-.7 3.7h-3.2V24C19.4 23.2 24 18.2 24 12 24 5.4 18.6 0 12 0S0 5.4 0 12c0 5.6 3.9 10.4 9.1 11.7Z"/>'],
  ['Instagram', 'https://www.instagram.com/contasdocampo.com.br/', '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="16.9" cy="7.1" r="1" fill="currentColor" stroke="none"/>'],
];
const redesHtml = (cls) => `<div class="${cls}">${REDES.map(([n, u, d]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${n} do Contas do Campo" class="rede rede-${n.toLowerCase()}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${d}</svg><span>${n === 'Instagram' ? '@contasdocampo.com.br' : 'Contas do Campo'}</span></a>`).join('')}</div>`;

const PADRAO_OG = 'inicio';
function layout({ titulo, descricao, slug, corpo, jsonld = [], secao = 'lavoura', head = '' }) {
  const og = existsSync(join(SRC, 'static', 'og', `${slug}.jpg`)) ? slug : PADRAO_OG;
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
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${url(slug)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(site.nome)}">
<meta property="og:url" content="${url(slug)}">
<meta property="og:image" content="${site.url}/og/${og}.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(titulo)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0F3D22">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fontes/barlow-condensed-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fontes/atkinson-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${CSS_V}">
${head}${ld}
</head>
<body class="sec-${secao}">
<header class="topo"><div class="larg">
<a class="marca" href="/">${LOGO}${esc(site.nome)}</a>
${redesHtml('redes-topo')}
<nav aria-label="Principal">${menu(slug)}</nav>
</div></header>
<main>
${corpo}
</main>
<footer><div class="larg rodape-grid"><div>
<p>${esc(site.nome)} — ${esc(site.slogan)}. Resultados são estimativas; confirme com um profissional da área.</p>
<p><a href="/sobre/">Sobre</a><a href="/privacidade/">Privacidade</a><a href="/termos/">Termos de uso</a><a href="/contato/">Contato</a></p>
<p>© ${site.ano} ${esc(site.nome)}</p></div>
${redesHtml('redes-rodape')}
</div></footer>
<script type="module" src="/assets/app.js?v=${JS_V}"></script>
</body>
</html>
`;
}

const numero = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 4, useGrouping: false });
function campoHtml(c) {
  const id = `f-${c.id}`;
  const [, moeda, resto] = String(c.unidade || '').match(/^(US\$|R\$)?\s*(.*)$/);
  const desc = [c.unidade && !c.unidades ? `${id}-u` : '', c.ajuda ? `${id}-a` : '', c.duvida ? `${id}-d` : '', `${id}-m`].filter(Boolean).join(' ');
  let ctrl;
  if (c.opcoes) {
    ctrl = `<select id="${id}" name="${c.id}" aria-describedby="${desc}">${c.opcoes.map((o) => `<option value="${esc(o.valor)}"${o.valor === c.padrao ? ' selected' : ''}>${esc(o.rotulo)}</option>`).join('')}</select>`;
  } else {
    const valor = c.padrao !== undefined ? ` value="${numero(c.padrao)}"` : ` placeholder="Ex.: ${c.exemplo.toLocaleString('pt-BR')}" data-exemplo="${c.exemplo}"`;
    const un = c.unidades
      ? `<select class="un" data-de="${c.id}" aria-label="Unidade: ${esc(c.rotulo)}">${UNIDADES[c.unidades].map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>`
      : (resto ? `<span class="un">${esc(resto)}</span>` : '');
    ctrl = `${moeda ? `<span class="un moeda">${moeda}</span>` : ''}<input id="${id}" name="${c.id}" type="text" inputmode="decimal" autocomplete="off"${valor}${c.opcional ? ' data-opcional' : ''}${c.duvida ? ` data-duvida="${c.duvida.acima}"` : ''} aria-describedby="${desc}">${un}`;
  }
  return `<div class="campo${c.largo ? ' full' : ''}"><label for="${id}">${esc(c.rotulo)}</label><div class="caixa">${ctrl}</div><div class="rodape">${c.unidade && !c.unidades ? `<span class="oculto" id="${id}-u">${esc(c.unidade)}</span>` : ''}${c.ajuda ? `<p class="ajuda" id="${id}-a">${esc(c.ajuda)}</p>` : ''}${c.unidades ? '<p class="ajuda convertido" hidden></p>' : ''}${c.duvida ? `<div role="status"><p class="duvida" id="${id}-d" hidden>${esc(c.duvida.texto)}</p></div>` : ''}<p class="msg" id="${id}-m" aria-live="polite"></p></div></div>`;
}

// O brinco amarelo: toda resposta aparece nele. Sai do servidor mostrando a conta de exemplo, com o selo EXEMPLO.
function brincoHtml(id, r) {
  const p = partes(r);
  return `<div class="brinco" id="${id}" data-estado="exemplo"><p class="selo">Exemplo</p><p class="num${p.num ? '' : ' frase'}" style="--n:${(p.num || p.rotulo).length}">${p.num || p.rotulo}</p><div class="diz"><p class="rot">${p.num ? p.rotulo : ''}</p><div class="det">${p.detalhes.map((d) => `<p>${semQuebra(d)}</p>`).join('')}</div><p class="dica">Digite os seus números.</p></div></div>`;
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
<ul>${daSecao.map((x) => `<li><a href="/${x.slug}/"${x.slug === t.slug ? ' aria-current="page"' : ''}>${esc(x.h1)}</a></li>`).join('')}</ul>
${outra ? `<a class="lado-outra" href="/${outra[0]}/">Ver calculadoras da ${outra[1].nome.toLowerCase()}</a>` : ''}
</aside>`;
  const { entradas, r } = calculosDe(t);
  const [formula, linhas] = CONTAS[t.calc];
  const corpo = `<div class="larg">
<p class="migalha"><a href="/">Início</a> › <a href="/${t.secao}/">${sec.nome}</a> › ${esc(t.h1)}</p>
<h1>${esc(t.h1)}</h1>
<p class="lead">${esc(t.descricao)}</p>
<section class="conta-grade" aria-label="Calculadora">
<form class="calc" data-calc="${esc(t.calc)}" data-saida="res" data-titulo="${esc(t.h1)}"${t.faixa ? ` data-faixa="${esc(JSON.stringify(t.faixa))}"` : ''} novalidate>
${t.campos.map(campoHtml).join('\n')}
<div class="full acoes"><button class="bt cheio" type="submit">Calcular</button><button class="bt" type="reset">Limpar</button></div>
</form>
${brincoHtml('res', r)}
<div class="detalhe" id="res-detalhe" tabindex="-1">
<div class="formula"><h2>A conta do exemplo</h2><p>${formula}</p><div class="linhas">${linhas(entradas, r.resultado).map((l) => `<p>${l}</p>`).join('')}</div></div>
${t.alerta ? `<p class="aviso">${esc(t.alerta)}</p>` : ''}
</div>
</section>
<div class="pagina"><div class="texto">
${videoHtml(t)}
<h2>Exemplo resolvido</h2>
${t.exemplo.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<h2>Como o cálculo funciona</h2>
${t.explicacao.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${faq.length ? `<h2>Perguntas frequentes</h2>\n${faq.map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('\n')}` : ''}
<p class="fonte"><strong>Fonte:</strong> ${t.fontes.map((f) => `<a href="${esc(f.url)}" rel="noopener" target="_blank">${esc(f.nome)}</a>`).join('; ')}.</p>
<p class="aviso">Resultado estimado, com base nas fórmulas da fonte citada. ${confirmeCom(t)}</p>
<div class="so-cel sec-${t.secao}"><h2>Outras calculadoras da ${sec.nome.toLowerCase()}</h2>
<ul class="contas">${relacionadas.map(item).join('')}</ul></div>
</div>${lado}</div></div>`;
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

// "Calculadora de" sai em letra leve para o assunto da conta saltar na lista; o texto do link continua inteiro.
const nomeHtml = (h1) => esc(h1).replace(/^(Calculadora de |Conversor de )/, '<span class="leve">$1</span>');
const item = (t) => `<li data-busca="${esc(t.palavras)}"><a href="/${t.slug}/"><strong>${nomeHtml(t.h1)}</strong><span>${esc(t.resumoCurto)}</span></a></li>`;
const gruposHtml = (k, nivel) => `<div class="grupos">${GRUPOS[k].map((g) => `<div><${nivel}>${esc(g)}</${nivel}><ul class="contas">${ferramentas.filter((t) => t.secao === k && t.grupo === g).map(item).join('')}</ul></div>`).join('')}</div>`;
const fotoComCredito = (k) => `<figure>${fotoHtml(k, '(min-width: 960px) 640px, 100vw', 'loading="lazy"')}<figcaption>${FOTOS[k].credito}</figcaption></figure>`;

const RENDIMENTOS = [50, 52, 54, 56];
function contaRapida() {
  const t = ferramentas.find((x) => x.calc === 'arroba');
  const { r } = calculosDe(t, { preco: 0 });
  const peso = t.campos.find((c) => c.id === 'pesoVivo');
  return `<form class="calc rapida sec-pecuaria" data-calc="arroba" data-saida="res-boi" data-titulo="${esc(t.h1)}" novalidate>
<h2>Quantas arrobas dá o seu boi?</h2>
${campoHtml(peso)}
<fieldset class="toques"><legend>Rendimento de carcaça</legend>${RENDIMENTOS.map((v) => `<label><input type="radio" name="rendimento" value="${v}"${v === 52 ? ' checked' : ''}><span>${v}%</span></label>`).join('')}</fieldset>
<input type="hidden" name="preco" value="0">
${brincoHtml('res-boi', r)}
<p class="mais"><a href="/${t.slug}/">Colocar o preço da arroba</a></p>
</form>`;
}

function paginaInicial() {
  const corpo = `<section class="abre"><div class="larg">
<div class="abre-txt">
<h1>As contas do campo, feitas na hora</h1>
<p>Para a lavoura e para o gado. Digite os números da sua propriedade e veja o resultado, com a fórmula e a fonte explicadas.</p>
<form class="busca" role="search"><label for="busca">Qual conta você quer fazer?</label>
<input id="busca" type="search" placeholder="Ex.: arroba, calcário, alqueire" autocomplete="off" enterkeyhint="go">
<div class="achados" id="achados" hidden></div><p class="oculto" id="busca-diz" role="status"></p></form>
</div>
<div class="cena">${fotoHtml('pecuaria', '(min-width: 960px) 60vw, 100vw', 'fetchpriority="high"')}
${contaRapida()}
</div>
</div></section>
<div class="larg">
${Object.entries(SECOES).map(([k, v]) => `<section class="parte sec-${k}" id="${k}"><div class="parte-topo"><div><h2>${v.nome}</h2><p>${v.texto}</p><p><a class="todas" href="/${k}/">Ver as ${ferramentas.filter((t) => t.secao === k).length} calculadoras</a></p></div>${k === 'lavoura' ? fotoComCredito(k) : ''}</div>
${gruposHtml(k, 'h3')}</section>`).join('\n')}
</div>
<section class="origem"><div class="larg"><ul><li>Grátis e sem cadastro</li><li>Fórmulas da Embrapa e de órgãos oficiais</li><li>Feito para usar no celular</li></ul>
<p>A fonte da fórmula aparece no fim de cada página. Encontrou um erro ou quer sugerir uma calculadora? <a href="/contato/">Fale com a gente</a>.</p>
<p class="credito">${FOTOS.pecuaria.credito}.</p></div></section>`;
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.nome, url: url(''), inLanguage: 'pt-BR' }];
  return layout({ titulo: `${site.nome} — ${site.slogan}`, descricao: 'Calculadoras grátis para lavoura e pecuária: calagem, adubação, sacas por hectare, umidade, arroba do boi, lotação de pasto e mais.', slug: '', corpo, jsonld });
}

function paginaSecao(k) {
  const v = SECOES[k];
  const corpo = `<section class="abre abre-secao"><div class="larg"><div class="abre-txt"><p class="migalha"><a href="/">Início</a> › ${v.nome}</p><h1>${v.titulo}</h1><p>${v.texto}</p></div>${fotoComCredito(k).replace('loading="lazy"', 'fetchpriority="high"')}</div></section>
<div class="larg parte sec-${k}"><h2>Escolha a calculadora</h2>
${gruposHtml(k, 'h3')}</div>`;
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Início', item: url('') }, { '@type': 'ListItem', position: 2, name: v.nome, item: url(k) }] }];
  return layout({ titulo: `${v.titulo} grátis — ${site.nome}`, descricao: `${v.titulo} grátis e sem cadastro: ${v.texto} Fórmulas de fontes oficiais, explicadas passo a passo.`, slug: k, corpo, jsonld, secao: k });
}

function paginaSimples(p) {
  const corpo = `<div class="larg simples"><div class="texto"><h1>${esc(p.h1)}</h1>\n${p.paragrafos.map((x) => `<p>${esc(x).replace(/\{site\}/g, esc(site.nome)).replace(/\{email\}/g, site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : 'o e-mail que será publicado aqui em breve').replace(/\{link:(https:\/\/[^|}]+)\|([^}]+)\}/g, '<a href="$1" rel="noopener" target="_blank">$2</a>')}</p>`).join('\n')}</div></div>`;
  return layout({ titulo: `${p.h1} — ${site.nome}`, descricao: p.descricao.replace(/\{site\}/g, site.nome), slug: p.slug, corpo });
}

export function build(opcoes = {}) {
  if (opcoes.url) site.url = opcoes.url;
  if (opcoes.destino) DIST = opcoes.destino; // cada teste monta na sua pasta, porque rodam ao mesmo tempo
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
