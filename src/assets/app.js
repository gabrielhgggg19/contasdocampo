import { parseNumero, formata } from '/calc/util.js';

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

for (const form of document.querySelectorAll('form[data-calc]')) {
  selecionaAoTocar(form);
  const saida = document.getElementById(form.dataset.saida);
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const mod = await import(`/calc/${form.dataset.calc}.js`);
    const entradas = {};
    form.querySelectorAll('.campo').forEach((c) => {
      c.classList.remove('invalido');
      c.querySelector('.msg').textContent = '';
    });
    for (const el of form.elements) {
      if (!el.name) continue;
      entradas[el.name] = el.tagName === 'SELECT' ? el.value : parseNumero(el.value);
    }
    const r = mod.calcula(entradas);
    if (!r.ok) {
      const campo = form.querySelector(`[name="${r.campo}"]`);
      saida.classList.remove('on');
      if (campo) {
        const box = campo.closest('.campo');
        box.classList.add('invalido');
        box.querySelector('.msg').textContent = r.msg;
        campo.focus();
      }
      return;
    }
    const usados = [...form.querySelectorAll('.campo')].map((c) => {
      const el = c.querySelector('input,select');
      const nome = c.querySelector('label').childNodes[0].textContent.trim();
      const v = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : formata(entradas[el.name], 4).replace(/,?0+$/, '');
      return `${nome}: <strong>${v}</strong>`;
    }).join(' · ');
    saida.innerHTML = (r.resumoHtml || `<p class="grande">${r.resumo}</p>`) + barra(form, r) + `<p class="usados">Calculado com: ${usados}</p>`;
    saida.appendChild(botaoZap(form, saida));
    saida.classList.add('on');
    saida.focus();
  });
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
function botaoZap(form, saida) {
  const linhas = [...saida.querySelectorAll('p:not(.usados):not(.faixa-nota)')].map((p) => p.textContent.trim()).filter(Boolean);
  const texto = `${form.dataset.titulo}: ${linhas.join(' — ')}\n${location.origin}${location.pathname}`;
  const a = document.createElement('a');
  a.className = 'zap';
  a.href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  a.target = '_blank';
  a.rel = 'noopener';
  a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>Mandar no WhatsApp';
  return a;
}

// Busca da página inicial: filtra as calculadoras enquanto a pessoa digita.
const busca = document.getElementById('busca');
if (busca) {
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const blocos = [...document.querySelectorAll('section.bloco')];
  const itens = blocos.flatMap((b) => [...b.querySelectorAll('.lista li')]).map((li) => [li, norm(li.textContent + ' ' + (li.dataset.busca || ''))]);
  const destaque = document.getElementById('destaque');
  const vazia = document.getElementById('busca-vazia');
  busca.addEventListener('input', () => {
    const termos = norm(busca.value).split(/\s+/).filter(Boolean);
    let achou = 0;
    for (const [li, txt] of itens) { const ok = termos.every((t) => txt.includes(t)); li.hidden = !ok; if (ok) achou++; }
    for (const b of blocos) {
      const vis = [...b.querySelectorAll('.lista li')].filter((li) => !li.hidden).length;
      b.hidden = vis === 0;
      const em = b.querySelector('.porta em');
      if (em) em.innerHTML = `Ver ${vis === 1 ? '<span class="n">1</span> calculadora' : `as <span class="n">${vis}</span> calculadoras`}`;
    }
    destaque.hidden = termos.length > 0;
    vazia.hidden = achou > 0;
  });
}
