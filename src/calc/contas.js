// "A conta com os seus números": para cada calculadora, a fórmula em palavras e as linhas com os valores usados.
// Só mostra; quem calcula é o módulo da própria calculadora. Cada linha "conta = resultado" é conferida em test/visual.test.js.
import { TIPOS } from './alqueire.js';
import { KG_BUSHEL } from './bushel.js';
import { FONTES } from './nitrogenio.js';

const n = (v, casas = 4) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
const rs = (v) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const CONTAS = {
  produtividade: ['Produção ÷ área ÷ 60 kg', (e, r) => [
    `${n(e.producaoKg)} ÷ ${n(e.areaHa)} = ${n(r.kgHa)} kg/ha`,
    `${n(r.kgHa)} ÷ 60 = ${n(r.scHa, 2)} sacas por hectare`]],
  calagem: ['(V2 − V1) × CTC ÷ PRNT', (e, r) => (r.ncTHa > 0 ? [
    `(${n(e.V2)} − ${n(e.V1)}) × ${n(e.T)} ÷ ${n(e.PRNT)} = ${n(r.ncTHa)} t/ha`,
    `${n(r.ncTHa)} × ${n(e.areaHa)} = ${n(r.totalT, 2)} toneladas na área`] : [
    `V2 (${n(e.V2)}%) não passa de V1 (${n(e.V1)}%), então não falta calcário.`])],
  umidade: ['Tira a impureza acima do limite e depois a água acima do padrão', (e, r) => {
    const linhas = [];
    let peso = e.pesoKg;
    if (e.impureza > e.impurezaPadrao) {
      peso = e.pesoKg * (1 - (e.impureza - e.impurezaPadrao) / 100);
      linhas.push(`${n(e.pesoKg)} × (100 − (${n(e.impureza)} − ${n(e.impurezaPadrao)})) ÷ 100 = ${n(peso)} kg sem a impureza`);
    } else linhas.push('Impureza dentro do limite: sem desconto.');
    if (e.umidade > e.umidadePadrao) linhas.push(`${n(peso)} × (100 − ${n(e.umidade)}) ÷ (100 − ${n(e.umidadePadrao)}) = ${n(r.pesoFinalKg)} kg líquidos`);
    else linhas.push('Umidade dentro do padrão: sem desconto.');
    if (r.descontoKg > 0) linhas.push(`${n(e.pesoKg)} − ${n(r.pesoFinalKg)} = ${n(r.descontoKg, 2)} kg de desconto`);
    return linhas;
  }],
  alqueire: ['Cada alqueire tem um tamanho em hectares', (e, r) => (e.sentido === 'ha-alq'
    ? [`${n(e.quantidade)} ÷ ${n(TIPOS[e.tipo])} = ${n(r.valor)} alqueires`]
    : [`${n(e.quantidade)} × ${n(TIPOS[e.tipo])} = ${n(r.valor)} hectares`])],
  sementes: ['População × espaçamento ÷ 10.000 ÷ germinação', (e, r) => [
    `${n(e.populacaoHa)} × ${n(e.espacamentoCm / 100)} ÷ 10.000 = ${n(r.plantasMetro)} plantas por metro`,
    `${n(r.plantasMetro)} ÷ ${n(e.germinacao / 100)} = ${n(r.sementesMetro, 2)} sementes por metro`,
    `${n(e.populacaoHa)} ÷ ${n(e.germinacao / 100)} × ${n(e.pms)} ÷ 1.000.000 = ${n(r.kgHa, 2)} kg por hectare`]],
  tanque: ['Tanque ÷ volume de calda × dose', (e, r) => [
    `${n(e.capacidade)} ÷ ${n(e.volumeCalda)} = ${n(r.haPorTanque)} hectares por tanque`,
    `${n(r.haPorTanque)} × ${n(e.dose)} = ${n(r.produto)} L ou kg por tanque`]],
  custo: ['Custo ÷ produtividade', (e, r) => [
    `${n(e.custoHa)} ÷ ${n(e.scHa)} = ${rs(r.custoPorSaca)} por saca`,
    `${n(e.custoHa)} ÷ ${n(e.precoSaca)} = ${n(r.scEquilibrio, 2)} sacas por hectare pagam o custo`,
    `${n(e.scHa)} × ${n(e.precoSaca)} − ${n(e.custoHa)} = ${rs(r.lucroHa)} por hectare`]],
  perdas: ['Grãos por m² × peso do grão', (e, r) => [
    `${n(e.graos)} ÷ ${n(e.areaM2)} = ${n(e.graos / e.areaM2)} grãos por m²`,
    `${n(e.graos / e.areaM2)} × ${n(e.peso100)} ÷ 100 × 10 = ${n(r.kgHa)} kg por hectare`,
    `${n(r.kgHa)} ÷ 60 = ${n(r.scHa, 2)} sacas por hectare`]],
  adubacao: ['Necessidade ÷ teor do adubo; vale a maior dose', (e, r) => [
    ...[['N', 'necN', 'teorN'], ['P₂O₅', 'necP', 'teorP'], ['K₂O', 'necK', 'teorK']].filter(([, nec]) => e[nec] > 0)
      .map(([nome, nec, teor]) => `${nome}: ${n(e[nec])} ÷ ${n(e[teor] / 100)} = ${n(e[nec] / (e[teor] / 100))} kg/ha`),
    `${n(r.doseKgHa)} × ${n(e.areaHa)} = ${n(r.totalKg, 2)} kg na área`]],
  pulverizador: ['60.000 × vazão ÷ (velocidade × espaçamento)', (e, r) => [
    `60.000 × ${n(e.vazaoBico)} ÷ (${n(e.velocidade)} × ${n(e.espacamento)}) = ${n(r.lHa, 2)} litros por hectare`]],
  gessagem: ['50 × argila (anual) ou 75 × argila (perene)', (e, r) => [
    `${e.tipo === 'perene' ? 75 : 50} × ${n(e.argila)} = ${n(r.kgHa)} kg/ha`,
    `${n(r.kgHa)} × ${n(e.areaHa)} ÷ 1.000 = ${n(r.totalKg / 1000)} toneladas na área`]],
  nitrogenio: ['Dose de N ÷ teor de N do adubo', (e, r) => [
    `${n(e.doseN)} ÷ ${n(FONTES[e.fonte] / 100)} = ${n(r.kgHa)} kg/ha do adubo`,
    `${n(r.kgHa)} × ${n(e.areaHa)} = ${n(r.totalKg, 2)} kg na área`,
    `${n(r.totalKg, 2)} ÷ 50 = ${n(r.sacos, 2)} sacos de 50 kg`]],
  bushel: ['Preço × dólar × 60 kg ÷ peso do bushel', (e, r) => [
    `${n(e.precoBushel)} × ${n(e.cambio)} × 60 ÷ ${n(KG_BUSHEL[e.grao])} = ${rs(r.reaisSaca)} por saca`]],
  frete: ['Frete por tonelada × 60 kg ÷ 1.000 kg', (e, r) => [
    `${n(e.freteTon)} × 60 ÷ 1.000 = ${rs(r.freteSaca)} por saca`,
    `${n(e.precoSaca)} − ${n(r.freteSaca)} = ${rs(r.liquido)} depois do frete`]],
  arroba: ['Peso vivo × rendimento ÷ 15 kg', (e, r) => [
    `${n(e.pesoVivo)} × ${n(e.rendimento)} ÷ 100 = ${n(r.carcaca)} kg de carcaça`,
    `${n(r.carcaca)} ÷ 15 = ${n(r.arrobas)} @`,
    ...(e.preco > 0 ? [`${n(r.arrobas)} × ${n(e.preco)} = ${rs(r.valor)}`] : [])]],
  lotacao: ['Cabeças × peso ÷ 450 kg ÷ área', (e, r) => [
    `${n(e.cabecas)} × ${n(e.pesoMedio)} ÷ 450 = ${n(r.ua)} UA`,
    `${n(r.ua)} ÷ ${n(e.areaHa)} = ${n(r.uaHa, 2)} UA por hectare`]],
  ganhopeso: ['(Peso atual − peso inicial) ÷ dias', (e, r) => [
    `(${n(e.pesoAtual)} − ${n(e.pesoInicial)}) ÷ ${n(e.dias)} = ${n(r.gmd)} kg por dia`,
    ...(r.diasAbate > 0 ? [`(${n(e.pesoAlvo)} − ${n(e.pesoAtual)}) ÷ ${n(r.gmd)} = ${n(r.diasAbate, 0)} dias até o abate`] : [])]],
  custoarroba: ['Custo ÷ arrobas produzidas', (e, r) => [
    `${n(e.cabecas)} × ${n(e.ganhoKg)} × ${n(e.rendimento)} ÷ 100 ÷ 15 = ${n(r.arrobas)} @ produzidas`,
    `${n(e.custoTotal)} ÷ ${n(r.arrobas)} = ${rs(r.custoArroba)} por @`]],
  salmineral: ['Cabeças × gramas por dia × dias ÷ 1.000', (e, r) => [
    `${n(e.cabecas)} × ${n(e.consumoG)} × ${n(e.dias)} ÷ 1.000 = ${n(r.totalKg)} kg de sal`,
    `${n(r.totalKg)} ÷ ${n(e.saco)} = ${n(r.sacos, 2)} sacos`]],
  confinamento: ['Peso × consumo ÷ matéria seca × preço', (e, r) => [
    `${n(e.pesoVivo)} × ${n(e.consumoPv)} ÷ 100 = ${n(r.kgMs)} kg de matéria seca por dia`,
    `${n(r.kgMs)} ÷ ${n(e.materiaSeca / 100)} = ${n(r.kgMn)} kg de dieta por dia`,
    `${n(r.kgMn)} × ${n(e.precoKg)} = ${rs(r.custoDia)} por animal por dia`,
    `${n(r.custoDia)} × ${n(e.dias)} × ${n(e.cabecas)} = ${rs(r.custoTotal)} no período`]],
  leite: ['Custo do mês ÷ litros do mês', (e, r) => [
    `${n(e.litrosDia)} × 30 = ${n(e.litrosDia * 30)} litros no mês`,
    `${n(e.custoMes)} ÷ ${n(e.litrosDia * 30)} = ${rs(r.custoLitro)} por litro`,
    `${n(e.litrosDia * 30)} × ${n(e.precoLitro)} − ${n(e.custoMes)} = ${rs(r.lucroMes)} no mês`]],
  prenhez: ['Vacas prenhes ÷ vacas expostas', (e, r) => [
    `${n(e.prenhes)} ÷ ${n(e.vacas)} × 100 = ${n(r.taxaPrenhez, 2)}% de prenhez`,
    ...(r.natalidade === null ? [] : [`${n(e.bezerros)} ÷ ${n(e.vacas)} × 100 = ${n(r.natalidade, 2)}% de natalidade`])]],
  rendimento: ['Carcaça ÷ peso vivo', (e, r) => [
    `${n(e.pesoCarcaca)} ÷ ${n(e.pesoVivo)} × 100 = ${n(r.rendimento, 2)}% de rendimento`,
    `${n(e.pesoCarcaca)} ÷ 15 = ${n(r.arrobas, 2)} @`]],
  silagem: ['Cabeças × kg por dia × dias, mais as perdas', (e, r) => {
    const semPerda = e.cabecas * e.consumoKg * e.dias / 1000;
    return [`${n(e.cabecas)} × ${n(e.consumoKg)} × ${n(e.dias)} ÷ 1.000 = ${n(semPerda)} t no cocho`,
      `${n(semPerda)} ÷ ${n(1 - e.perdas / 100)} = ${n(r.toneladas)} t com as perdas`,
      `${n(r.toneladas)} ÷ ${n(e.produtividade)} = ${n(r.hectares, 2)} hectares`];
  }],
};
