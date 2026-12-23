import { parseNumero, formata } from '/calc/util.js';

// O mesmo ?v= deste arquivo vai nos outros, para nunca misturar versão nova com velha guardada no aparelho.
const V = new URL(import.meta.url).search;

// Tocar num campo seleciona o número todo: digitar 50 por cima do "1" dá 50, nunca 150.
// O iPhone desfaz a seleção quando o dedo solta, então ela é refeita no click que vem do primeiro toque.
// Do segundo toque em diante o cursor vai para onde a pessoa tocou.
function selecionaAoTocar(form) {
  const ehTexto = (el) => el instanceof HTMLInputElement && el.type === 'text';
  const tudo = (el) => el.setSelectionRange(0, el.value.length);
  let primeiroToque = null;
  const tocou = (ev) => { if (ehTexto(ev.target) && ev.target !== document.activeElement) primeiroToque = ev.target; };
  form.addEventListener('pointerdown', tocou);
  form.addEventListener('mousedown', tocou);
  form.addEventListener('focusin', (ev) => { if (ehTexto(ev.target)) tudo(ev.target); });
  form.addEventListener('click', (ev) => {
    const el = ev.target;
    if (el !== primeiroToque) return;
    primeiroToque = null;
    // quem arrastou para marcar só um pedaço fica com o pedaço marcado
    if (el.selectionStart !== el.selectionEnd) return;
    tudo(el);
    setTimeout(() => { if (el === document.activeElement && el.selectionStart === el.selectionEnd) tudo(el); }, 0);
  });
}

const forms = [...document.querySelectorAll('form[data-calc]')];
if (forms.length) {
  const { partes, semQuebra } = await import(`/calc/mostra.js${V}`);
  const { CONTAS } = await import(`/calc/contas.js${V}`);
  for (const form of forms) {
    selecionaAoTocar(form);
    import(`/calc/${form.dataset.calc}.js${V}`).then((mod) => ligaCalculadora(form, mod.calcula, partes, semQuebra, CONTAS[form.dataset.calc]));
  }
  cuidaDaBarra();
}

// Calcula enquanto a pessoa digita. O brinco tem quatro estados:
// exemplo (ninguém mexeu), falta (campo vazio), erro (valor impossível) e ok. Só o "ok" é número da pessoa.
function ligaCalculadora(form, calcula, partes, semQuebra, [formula, linhas]) {
  const brinco = document.getElementById(form.dataset.saida);
  const detalhe = document.getElementById(`${form.dataset.saida}-detalhe`);
  const inicial = { brinco: brinco.innerHTML, detalhe: detalhe?.innerHTML };
  const campos = [...form.querySelectorAll('[name]')].filter((el) => el.type !== 'radio' && el.type !== 'hidden');
  const mexidos = new Set();
  const diz = document.createElement('p');
  diz.className = 'oculto';
  diz.setAttribute('role', 'status');
  form.append(diz);
  let esperaErro, esperaDiz;

  const unidadeDe = (el) => form.querySelector(`[data-de="${el.name}"]`);
  const rotulo = (el) => form.querySelector(`label[for="${el.id}"]`).textContent.trim();
  const curto = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  const vazio = (el) => el.tagName === 'INPUT' && el.value.trim() === '';

  // Número alto demais para a unidade escolhida: pergunta, mas não trava a conta.
  const duvidaDe = (el) => el.closest('.campo').querySelector('.duvida');
  // Fora da página, "Total para a área" não diz qual área: troca pela que a pessoa digitou.
  function comArea(linha) {
    const el = campos.find((x) => x.name === 'areaHa');
    if (!el) return linha;
    const un = unidadeDe(el);
    return linha.replace(/^Total(?: para a área)?:/, `Total para ${el.value.trim()} ${!un || un.value === '1' ? 'ha' : un.selectedOptions[0].text}:`);
  }

  function ler() {
    const e = Object.fromEntries(new FormData(form));
    for (const el of form.querySelectorAll('input[name]')) {
      if (el.type === 'radio') { e[el.name] = parseNumero(e[el.name]); continue; }
      const v = parseNumero(el.value);
      const un = unidadeDe(el);
      e[el.name] = v === null ? (vazio(el) && 'opcional' in el.dataset ? 0 : null) : (un ? v * Number(un.value) : v);
    }
    return e;
  }

  // Erro de um campo já preenchido, mesmo que ainda falte preencher outros.
  function achaErro(e, r) {
    const torto = campos.find((el) => el.tagName === 'INPUT' && !vazio(el) && parseNumero(el.value) === null);
    if (torto) return { el: torto, msg: 'Digite só o número. Exemplo: 12,5' };
    if (r.ok) return null;
    const doErro = (x) => campos.find((el) => el.name === x.campo);
    if (!vazio(doErro(r))) return { el: doErro(r), msg: r.msg };
    const completo = { ...e };
    for (const el of campos) if (completo[el.name] === null) completo[el.name] = parseNumero(el.defaultValue) ?? Number(el.dataset.exemplo);
    const r2 = calcula(completo);
    return !r2.ok && !vazio(doErro(r2)) && /precisa (ser|estar)/.test(r2.msg) ? { el: doErro(r2), msg: r2.msg } : null;
  }

  function marca(erro) {
    for (const el of campos) {
      const ruim = erro?.el === el;
      const caixa = el.closest('.campo');
      caixa.classList.toggle('invalido', ruim);
      caixa.querySelector('.msg').textContent = ruim ? erro.msg : '';
      if (ruim) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    }
  }

  function pinta(estado, { num = '', rot = '', det = [], naBarra }) {
    brinco.dataset.estado = estado;
    const n = brinco.querySelector('.num');
    n.textContent = num || rot;
    n.classList.toggle('frase', !num);
    n.style.setProperty('--n', (num || rot).length);
    brinco.querySelector('.rot').textContent = num ? rot : '';
    brinco.querySelector('.det').innerHTML = det.map((d) => `<p${d === naBarra ? ' class="na-barra"' : ''}>${semQuebra(d)}</p>`).join('');
  }

  function mostraDetalhe(e, r, det) {
    if (!detalhe) return;
    const naoMexeu = campos.filter((el) => !mexidos.has(el.name) && !('opcional' in el.dataset) && (el.tagName === 'SELECT' || el.defaultValue !== ''))
      .map((el) => `${rotulo(el)}: <strong>${el.tagName === 'SELECT' ? el.selectedOptions[0].text : `${el.value} ${unidadeDe(el)?.selectedOptions[0].text ?? el.closest('.caixa').querySelector('.un:not(.moeda)')?.textContent ?? ''}`.trim().replace(' %', '%')}</strong>`);
    detalhe.querySelector('.formula').innerHTML = `<h2>A conta com os seus números</h2><p>${formula}</p><div class="linhas">${linhas(e, r.resultado).map((l) => `<p>${l}</p>`).join('')}</div>`
      + (naoMexeu.length ? `<p class="confira">Já veio na página e você não mudou. ${naoMexeu.join(' · ')}. Confira se vale para você.</p>` : '');
    detalhe.querySelector('.resto')?.remove();
    const resto = document.createElement('div');
    resto.className = 'resto';
    resto.innerHTML = `<div class="det-cel">${det.map((d) => `<p>${d}</p>`).join('')}</div>${barra(form, r)}`;
    detalhe.prepend(resto);
  }

  function atualiza() {
    clearTimeout(esperaErro);
    clearTimeout(esperaDiz);
    const e = ler();
    const r = calcula(e);
    const erro = achaErro(e, r);
    for (const el of campos) {
      const un = unidadeDe(el);
      if (!un) continue;
      const p = el.closest('.campo').querySelector('.convertido');
      p.hidden = un.value === '1' || e[el.name] === null;
      p.textContent = p.hidden ? '' : `${el.value.trim()} ${un.selectedOptions[0].text} = ${curto(e[el.name])} ${un.options[0].text}`;
    }
    for (const el of campos) if (el.dataset.duvida) duvidaDe(el).hidden = !(unidadeDe(el)?.value === '1' && e[el.name] > Number(el.dataset.duvida));
    form.querySelector('.zap')?.remove();
    if (r.ok && !erro) {
      marca(null);
      const { num, rotulo: rot, detalhes, naBarra } = partes(r);
      pinta('ok', { num, rot, det: detalhes, naBarra });
      mostraDetalhe(e, r, detalhes);
      if (detalhe) form.querySelector('.acoes').append(botaoZap(form, [`${num} ${rot}`.trim(), ...detalhes.map(comArea)]));
      esperaDiz = setTimeout(() => { diz.textContent = r.resumo; }, 1000);
      if (detalhe) detalhe.hidden = false;
      return null;
    }
    if (detalhe) { detalhe.querySelector('.resto')?.remove(); detalhe.querySelector('.formula').innerHTML = ''; }
    if (erro) {
      pinta('erro', { num: '–', rot: `Confira: ${rotulo(erro.el)}` });
      // espera a pessoa terminar de digitar antes de reclamar ("5" ainda pode virar "52")
      if (campos.includes(document.activeElement)) { if (form.querySelector('.invalido')) marca(erro); else esperaErro = setTimeout(() => marca(erro), 1200); } else marca(erro);
      return erro;
    }
    marca(null);
    const faltam = campos.filter((el) => vazio(el) && !('opcional' in el.dataset));
    pinta('falta', { num: '–', rot: faltam.length ? `Falta preencher: ${rotulo(faltam[0])}${faltam.length > 1 ? ` e mais ${faltam.length - 1}` : ''}` : r.msg });
    return { el: faltam[0] ?? campos.find((el) => el.name === r.campo), msg: r.msg };
  }

  const mudou = (ev) => {
    if (!ev.target.name && !ev.target.dataset.de) return;
    if (ev.target.name) mexidos.add(ev.target.name); // trocar só a unidade não conta: o número continua sendo o da página
    diz.textContent = '';
    atualiza();
  };
  form.addEventListener('input', mudou);
  form.addEventListener('focusout', () => { if (brinco.dataset.estado === 'erro') setTimeout(() => { if (brinco.dataset.estado === 'erro') atualiza(); }, 0); });
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const falta = atualiza();
    if (falta) { marca(falta); falta.el.focus(); return; }
    document.activeElement?.blur();
    (detalhe || brinco).focus?.();
  });
  form.addEventListener('reset', () => setTimeout(() => {
    mexidos.clear();
    clearTimeout(esperaErro); clearTimeout(esperaDiz);
    diz.textContent = '';
    marca(null);
    form.querySelector('.zap')?.remove();
    form.querySelectorAll('.convertido,.duvida').forEach((p) => { p.hidden = true; });
    brinco.dataset.estado = 'exemplo';
    brinco.innerHTML = inicial.brinco;
    if (detalhe) detalhe.innerHTML = inicial.detalhe;
    campos[0].focus();
  }, 0));

  // Voltou para a página e o navegador devolveu o que estava digitado? Então já não é exemplo.
  const devolvidos = () => {
    for (const el of campos) if (el.tagName === 'INPUT' && el.value !== el.defaultValue) mexidos.add(el.name);
    if (mexidos.size) atualiza();
  };
  devolvidos();
  addEventListener('pageshow', devolvidos);
}

// A barra do resultado (celular) fica acima do teclado do iPhone e do anúncio fixo do Google, nunca por cima nem por baixo deles.
function cuidaDaBarra() {
  const raiz = document.documentElement;
  const px = (nome, v) => raiz.style.setProperty(nome, `${Math.round(v)}px`);
  const mede = () => {
    let baixo = 0, alto = 0;
    for (const ad of document.querySelectorAll('ins.adsbygoogle[data-anchor-status]')) {
      const c = ad.getBoundingClientRect();
      if (ad.dataset.anchorStatus !== 'displayed' || getComputedStyle(ad).position !== 'fixed' || !c.height) continue;
      if (c.top <= 1) alto = Math.max(alto, c.bottom); else baixo = Math.max(baixo, innerHeight - c.top);
    }
    const vv = window.visualViewport;
    const teclado = vv && vv.scale === 1 ? innerHeight - vv.height - vv.offsetTop : 0;
    px('--rodape', Math.max(baixo, teclado > 120 ? teclado : 0));
    px('--teto', alto);
  };
  const doAnuncio = new MutationObserver(mede);
  const procura = () => {
    for (const ad of document.querySelectorAll('ins.adsbygoogle')) doAnuncio.observe(ad, { attributes: true, attributeFilter: ['style', 'data-anchor-status'] });
    mede();
  };
  new MutationObserver(procura).observe(document.body, { childList: true });
  addEventListener('resize', mede);
  window.visualViewport?.addEventListener('resize', mede);
  procura();
}

// Barra baixo/bom/alto: só aparece onde a página traz a faixa com fonte (campo "faixa" da calculadora).
function barra(form, r) {
  if (!form.dataset.faixa) return '';
  const f = JSON.parse(form.dataset.faixa);
  const v = r.resultado?.[f.chave];
  if (typeof v !== 'number') return '';
  const pos = Math.max(0, Math.min(100, (v / f.max) * 100));
  let ini = 0;
  const larg = f.zonas.map((z) => { const w = ((z.ate - ini) / f.max) * 100; ini = z.ate; return w; });
  const zonas = f.zonas.map((z, i) => `<span class="z z-${z.tipo}" style="width:${larg[i]}%"></span>`).join('');
  const leg = f.zonas.map((z, i) => `<span style="width:${larg[i]}%">${z.rotulo}</span>`).join('');
  const atual = f.zonas.find((z) => v <= z.ate) || f.zonas[f.zonas.length - 1];
  return `<div class="faixa" role="img" aria-label="${formata(v, 2)} ${f.unidade}: ${atual.rotulo}"><div class="faixa-trilho">${zonas}<i class="faixa-marca" style="left:${pos}%"></i></div><div class="faixa-leg" aria-hidden="true">${leg}</div><p class="faixa-nota">${f.nota}</p></div>`;
}

// Botão "Mandar no WhatsApp" com o resultado e o endereço da página.
function botaoZap(form, linhas) {
  const texto = `${form.dataset.titulo}: ${linhas.join(' — ')}\n${location.origin}${location.pathname}`;
  const a = document.createElement('a');
  a.className = 'bt zap';
  a.href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  a.target = '_blank';
  a.rel = 'noopener';
  a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>Mandar no WhatsApp';
  return a;
}

// Busca da página inicial: lê as listas que já estão na página e mostra as contas achadas logo abaixo do campo.
const busca = document.getElementById('busca');
if (busca) {
  const { criaBusca } = await import(`/assets/busca.js${V}`);
  const achados = document.getElementById('achados');
  const diz = document.getElementById('busca-diz');
  const procurar = criaBusca([...document.querySelectorAll('.contas li')].map((li) => ({
    nome: li.querySelector('strong').textContent, palavras: li.dataset.busca, texto: li.querySelector('a > span').textContent, li })));
  const mostra = () => {
    const lista = procurar(busca.value);
    achados.hidden = !lista;
    if (!lista) { diz.textContent = ''; return; }
    diz.textContent = lista.length ? `${lista.length} ${lista.length === 1 ? 'conta encontrada' : 'contas encontradas'}` : 'Nenhuma conta encontrada';
    if (lista.length) {
      const ul = document.createElement('ul');
      ul.append(...lista.slice(0, 6).map((x) => x.li.cloneNode(true)));
      achados.replaceChildren(ul);
    } else achados.innerHTML = '<p>Nenhuma calculadora com esse nome. Tente outra palavra, como “boi”, “soja” ou “adubo”.</p>';
  };
  busca.addEventListener('input', mostra);
  busca.form.addEventListener('submit', (ev) => { ev.preventDefault(); mostra(); achados.querySelector('a')?.click(); });
  busca.form.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { achados.hidden = true; busca.focus(); } });
  if (busca.value) mostra();
}
