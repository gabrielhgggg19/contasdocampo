// Busca da página inicial. Aceita palavra do dia a dia (veneno, capim), sem acento e com erro leve de digitação.
export const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const VAZIAS = new Set(('a o as os um uma uns de do da dos das no na nos nas em e ou por para pra pro com sem ao que se eu '
  + 'meu minha meus minhas seu sua quanto quanta quantos quantas qual como ta esta e fazer faz saber ver preciso quero dar da '
  + 'calcular calculo calculadora calculadoras conta contas conversor converter kg').split(' '));
const palavras = (s) => norm(s).split(/[^a-z0-9%]+/).filter((p) => p && !VAZIAS.has(p));
const singular = (p) => (p.length > 3 ? p.replace(/oes$/, 'ao').replace(/([rz])es$/, '$1').replace(/s$/, '') : p);

// Quantas letras trocar, tirar, pôr ou inverter para uma palavra virar a outra (para em `max`).
function distancia(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let ant2 = [], ant = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const at = [i];
    for (let j = 1; j <= b.length; j++) {
      at[j] = Math.min(ant[j] + 1, at[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) at[j] = Math.min(at[j], ant2[j - 2] + 1);
    }
    ant2 = ant; ant = at;
  }
  return ant[b.length];
}

// 3 = palavra igual, 2 = começo da palavra, 1 = parecida (erro de digitação), 0 = nada a ver
function acerto(termo, palavra) {
  if (termo === palavra) return 3;
  if (termo.length >= 2 && palavra.startsWith(termo)) return 2;
  if (termo.length < 4 || palavra.length < 4) return 0;
  const max = termo.length >= 8 ? 2 : 1;
  if (distancia(termo, palavra, max) <= max) return 1;
  return termo.length >= 5 && palavra.length > termo.length && distancia(termo, palavra.slice(0, termo.length), 1) <= 1 ? 1 : 0;
}

/** itens: [{ nome, palavras, texto, ... }] → função que devolve os itens achados, do melhor para o pior; null se nada foi digitado. */
export function criaBusca(itens) {
  const indice = itens.map((item) => ({ item, campos: [[3, item.nome], [2, item.palavras], [1, item.texto]].map(([peso, t]) => [peso, palavras(t).map(singular)]) }));
  return (texto) => {
    const termos = palavras(texto).map(singular);
    if (!termos.length) return null;
    const notas = indice.map(({ item, campos }) => {
      let nota = 0, achados = 0, pior = 3;
      for (const t of termos) {
        let melhor = 0, tipo = 0;
        for (const [peso, ps] of campos) for (const p of ps) {
          const a = acerto(t, p);
          if (a && a * 10 + peso > melhor) { melhor = a * 10 + peso; tipo = a; }
        }
        if (melhor) { nota += melhor; achados++; pior = Math.min(pior, tipo); }
      }
      return { item, nota, achados, pior };
    }).filter((x) => x.achados);
    if (!notas.length) return [];
    // fica com quem acertou mais palavras; se alguém acertou sem erro de digitação, os "parecidos" saem
    const mais = Math.max(...notas.map((x) => x.achados));
    let bons = notas.filter((x) => x.achados === mais);
    if (bons.some((x) => x.pior > 1)) bons = bons.filter((x) => x.pior > 1);
    return bons.sort((a, b) => b.nota - a.nota).map((x) => x.item);
  };
}
