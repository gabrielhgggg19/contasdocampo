// Utilidades compartilhadas pelas calculadoras (rodam no navegador e no Node).

/** Converte texto digitado ("3,5", "3.5", "1.234,5") em número; vazio/inválido → null. */
export function parseNumero(txt) {
  if (txt === undefined || txt === null) return null;
  let s = String(txt).trim().replace(/\s/g, '');
  if (s === '') return null;
  if (s.includes(',')) {
    // padrão brasileiro: ponto = milhar, vírgula = decimal
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) {
    // "360.000" ou "1.234.567": ponto como separador de milhar
    s = s.replace(/\./g, '');
  }
  if (!/^-?\d*\.?\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Formata número em pt-BR com casas decimais fixas. */
export function formata(n, casas = 2) {
  return n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

/** Resultado de erro padronizado, ligado a um campo do formulário. */
export function erro(campo, msg) {
  return { ok: false, campo, msg };
}

/** Exige número positivo (> 0). Retorna erro ou null. */
export function exigePositivo(entradas, campo, nome) {
  const v = entradas[campo];
  if (typeof v !== 'number' || !Number.isFinite(v)) return erro(campo, `Informe ${nome}.`);
  if (v <= 0) return erro(campo, `${nome[0].toUpperCase() + nome.slice(1)} precisa ser maior que zero.`);
  return null;
}

/** Exige número ≥ 0 e, opcionalmente, ≤ max. */
export function exigeFaixa(entradas, campo, nome, min = 0, max = Infinity) {
  const v = entradas[campo];
  if (typeof v !== 'number' || !Number.isFinite(v)) return erro(campo, `Informe ${nome}.`);
  if (v < min || v > max) {
    const faixa = max === Infinity ? `no mínimo ${formata(min, 0)}` : `entre ${formata(min, 0)} e ${formata(max, 0)}`;
    return erro(campo, `${nome[0].toUpperCase() + nome.slice(1)} precisa estar ${faixa}.`);
  }
  return null;
}
