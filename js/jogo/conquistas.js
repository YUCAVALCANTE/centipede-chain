// Centipede.chain: conquistas. Celebram o que o próprio jogo consegue observar (concluir um lugar, prever bem antes de
// testar, acertar sem errar, revisar). Não liberam nada: XP e peças não substituem domínio. Cada uma é um azulejo com o objeto que lhe dá o nome.
import { L } from './i18n.js';
import { h } from './ui.js';
import { centopeia, segmentosDe } from './centopeia.js';
import { marcasDe } from './corrente.js';

// desc conta o que foi feito, na conquista ganha; meta diz o que fazer, enquanto ela falta
const acao = (feito, fazer, pt, en) => ({ desc: { pt: `${feito[0]} ${pt}`, en: `${feito[1]} ${en}` }, meta: { pt: `${fazer[0]} ${pt}`, en: `${fazer[1]} ${en}` } });
const doMundo = (no, nome, pt, en) => ({
  id: `mundo-${no}`, nome, ...acao(['Concluiu o', 'Completed'], ['Conclua o', 'Complete'], `Mundo ${no}`, `World ${no}`), mundo: { pt: `Mundo ${no}`, en: `World ${no}` }, tema: { pt, en },
  medir: (C, st) => {
    const m = C.mundos.find(x => x.numero === no), ids = m ? [...m.licoes, m.desafio] : [];
    return { feitos: ids.filter(id => st.licoes[id]?.concluida).length, total: ids.length };
  },
});
const ate = (n, total) => ({ feitos: Math.min(n, total), total });

export const CONQUISTAS = [
  doMundo('01', { pt: 'Escrivão da vila', en: 'Village scribe' }, 'O livro de registros', 'The ledger'),
  doMundo('02', { pt: 'Olho de oleiro', en: 'Tile maker\'s eye' }, 'A impressão digital', 'The fingerprint'),
  doMundo('03', { pt: 'Mestre dos arcos', en: 'Master of arches' }, 'Os blocos encadeados', 'Chained blocks'),
  doMundo('04', { pt: 'Vizinho de confiança', en: 'Trusted neighbour' }, 'As cópias', 'The copies'),
  doMundo('05', { pt: 'Voz da praça', en: 'Voice of the square' }, 'O consenso', 'Consensus'),
  doMundo('06', { pt: 'Guarda do portão', en: 'Gatekeeper' }, 'Chaves e assinaturas', 'Keys and signatures'),
  doMundo('07', { pt: 'Freguês esperto', en: 'Savvy customer' }, 'Moedas, fichas e golpes', 'Coins, tokens and scams'),
  doMundo('08', { pt: 'Mestre do moinho', en: 'Mill master' }, 'Contratos inteligentes', 'Smart contracts'),
  doMundo('09', { pt: 'Leitor de casos', en: 'Case reader' }, 'Casos reais, com data e fonte', 'Real cases, dated and sourced'),
  doMundo('10', { pt: 'Membro da Câmara', en: 'Council member' }, 'O veredito', 'The verdict'),
  { id: 'sem-lasca', nome: { pt: 'Sem uma lasca', en: 'Not a chip' }, ...acao(['Concluiu', 'Completed'], ['Conclua', 'Complete'], '10 lições sem errar nenhuma vez.', '10 lessons without a single mistake.'),
    medir: (C, st) => ate(C.ordem.filter(id => st.licoes[id]?.semErro).length, 10) },
  { id: 'boa-previsao', nome: { pt: 'Antes do forno', en: 'Before the kiln' }, ...acao(['Acertou', 'Got'], ['Acerte', 'Get'], '6 previsões feitas antes de testar.', '6 predictions right before testing.'),
    medir: (C, st) => ate((st.previsoes || []).filter(p => p.certa).length, 6) },
  { id: 'memoria', nome: { pt: 'Memória da vila', en: 'Village memory' }, ...acao(['Fez', 'Did'], ['Faça', 'Do'], 'a revisão do dia em 5 dias diferentes.', 'the daily review on 5 different days.'),
    medir: (C, st) => ate((st.revisoes || []).length, 5) },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => {
    const { feitos, total } = c.medir(C, st);
    return { ...c, feitos, total, ganha: total > 0 && feitos >= total };
  });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// A peça da conquista: pintada quando ganha, só o risco do desenho enquanto falta
export function selo(c, ganha = true) {
  return h('img', { src: `img/arte/conq-${c.id}.webp`, alt: '', class: `selo-peca ${ganha ? '' : 'por-ganhar'}`, width: 144, height: 144 });
}

const rotuloProgresso = c => c.ganha ? L('✓ Conquistada', '✓ Earned') : L(`${c.feitos} de ${c.total}`, `${c.feitos} of ${c.total}`);

// O que foi feito (ou falta fazer) numa linha e, nos lugares da vila, o tema na outra
// No celular o verbo some: a marca de conquistada, ou o "2 de 5", já diz se falta
const frase = c => {
  const d = c.ganha ? c.desc : c.meta;
  if (!c.tema) return L(d.pt, d.en);
  const mundo = L(c.mundo.pt, c.mundo.en);
  return [h('span', { class: 'conq-feito' }, h('span', { class: 'conq-verbo' }, L(d.pt, d.en).slice(0, -mundo.length)), mundo), L(c.tema.pt, c.tema.en)];
};
// A medida em azulejinhos, um para cada passo da meta
const azulejinhos = c => h('span', { class: 'azulejinhos', style: `--n:${c.total > 6 ? 5 : c.total}`, 'aria-hidden': 'true' }, Array.from({ length: c.total }, (_, i) => h('i', { class: i < c.feitos ? 'on' : '' })));

// Uma prateleira corrida, de ponta a ponta do quadro: as peças ficam em pé na tábua e a etiqueta vai embaixo dela
const prateleira = (titulo, lista, enfeite) => [h('h3', {}, titulo), h('ul', { class: 'conq-lista' }, lista.map(c => h('li', { class: `conq ${c.ganha ? 'ganha' : ''}` },
  h('div', { class: 'conq-lugar' }, selo(c, c.ganha)),
  h('div', { class: 'conq-etiqueta' }, h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, frase(c)),
    h('p', { class: 'conq-prog' }, rotuloProgresso(c),
      c.ganha ? null : azulejinhos(c))))), enfeite)];

// Seção do mapa com todas as conquistas e quanto falta para cada uma
export function secaoConquistas(C, st) {
  const lista = calcularConquistas(C, st);
  const n = lista.filter(c => c.ganha).length, feita = id => !!st.licoes[id]?.concluida;
  return h('section', { class: 'conquistas', 'aria-labelledby': 'conq-t' },
    h('div', { class: 'conq-cab' }, h('h2', { id: 'conq-t' }, L('Conquistas', 'Achievements')),
      h('p', { class: 'small' }, L(`${n} de ${lista.length}. Marcam o caminho; não liberam nada.`, `${n} of ${lista.length}. They mark the path; they don't unlock anything.`))),
    prateleira(L('Os dez lugares da vila', 'The village\'s ten places'), lista.filter(c => c.id.startsWith('mundo-'))),
    prateleira(L('O seu jeito de estudar', 'How you study'), lista.filter(c => !c.id.startsWith('mundo-')),
      h('li', { class: 'conq-bicho', 'aria-hidden': 'true' }, centopeia({ n: innerWidth < 760 ? 6 : segmentosDe(C.ordem.filter(feita).length, C.ordem.length), marcas: marcasDe(C, feita), altura: 170, pos: .5, ergue: 1 }))));
}

// Cartão que aparece quando uma conquista nova chega (fim de missão ou de revisão)
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'conq-nova', role: 'status' },
    ...novas.map(c => h('div', { class: 'conq-nova-item' }, selo(c, true),
      h('div', {}, h('p', { class: 'kicker' }, L('Nova conquista', 'New achievement')), h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, frase(c))))));
}
