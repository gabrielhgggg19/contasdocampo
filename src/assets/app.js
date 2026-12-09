import { parseNumero, formata } from '/calc/util.js';

for (const form of document.querySelectorAll('form[data-calc]')) {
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
    saida.innerHTML = (r.resumoHtml || `<p class="grande">${r.resumo}</p>`) + `<p class="usados">Calculado com: ${usados}</p>`;
    saida.classList.add('on');
    saida.focus();
  });
}
