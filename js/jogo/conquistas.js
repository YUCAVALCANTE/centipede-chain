// Centipede.chain: conquistas. Celebram o que o próprio jogo consegue observar (concluir um lugar, prever bem antes de
// testar, acertar sem errar, revisar). Não liberam nada: XP e peças não substituem domínio. Cada uma é um azulejo com o objeto que lhe dá o nome.
import { L } from './i18n.js';
import { h } from './ui.js';

const doMundo = (no, nome, desc) => ({
  id: `mundo-${no}`, nome, desc,
  medir: (C, st) => {
    const m = C.mundos.find(x => x.numero === no), ids = m ? [...m.licoes, m.desafio] : [];
    return { feitos: ids.filter(id => st.licoes[id]?.concluida).length, total: ids.length };
  },
});
const ate = (n, total) => ({ feitos: Math.min(n, total), total });

export const CONQUISTAS = [
  doMundo('01', { pt: 'Escrivão da vila', en: 'Village scribe' }, { pt: 'Concluiu o Mundo 01: o livro de registros.', en: 'Completed World 01: the ledger.' }),
  doMundo('02', { pt: 'Olho de oleiro', en: 'Tile maker\'s eye' }, { pt: 'Concluiu o Mundo 02: a impressão digital.', en: 'Completed World 02: the fingerprint.' }),
  doMundo('03', { pt: 'Mestre dos arcos', en: 'Master of arches' }, { pt: 'Concluiu o Mundo 03: os blocos encadeados.', en: 'Completed World 03: chained blocks.' }),
  doMundo('04', { pt: 'Vizinho de confiança', en: 'Trusted neighbour' }, { pt: 'Concluiu o Mundo 04: as cópias.', en: 'Completed World 04: the copies.' }),
  doMundo('05', { pt: 'Voz da praça', en: 'Voice of the square' }, { pt: 'Concluiu o Mundo 05: o consenso.', en: 'Completed World 05: consensus.' }),
  doMundo('06', { pt: 'Guarda do portão', en: 'Gatekeeper' }, { pt: 'Concluiu o Mundo 06: chaves e assinaturas.', en: 'Completed World 06: keys and signatures.' }),
  doMundo('07', { pt: 'Freguês esperto', en: 'Savvy customer' }, { pt: 'Concluiu o Mundo 07: moedas, fichas e golpes.', en: 'Completed World 07: coins, tokens and scams.' }),
  doMundo('08', { pt: 'Mestre do moinho', en: 'Mill master' }, { pt: 'Concluiu o Mundo 08: contratos inteligentes.', en: 'Completed World 08: smart contracts.' }),
  doMundo('09', { pt: 'Leitor de casos', en: 'Case reader' }, { pt: 'Concluiu o Mundo 09: casos reais, com data e fonte.', en: 'Completed World 09: real cases, dated and sourced.' }),
  doMundo('10', { pt: 'Membro da Câmara', en: 'Council member' }, { pt: 'Concluiu o Mundo 10: o veredito.', en: 'Completed World 10: the verdict.' }),
  { id: 'sem-lasca', nome: { pt: 'Sem uma lasca', en: 'Not a chip' }, desc: { pt: 'Concluiu 10 lições sem errar nenhuma vez.', en: 'Completed 10 lessons without a single mistake.' },
    medir: (C, st) => ate(C.ordem.filter(id => st.licoes[id]?.semErro).length, 10) },
  { id: 'boa-previsao', nome: { pt: 'Antes do forno', en: 'Before the kiln' }, desc: { pt: 'Acertou 6 previsões feitas antes de testar.', en: 'Got 6 predictions right before testing.' },
    medir: (C, st) => ate((st.previsoes || []).filter(p => p.certa).length, 6) },
  { id: 'memoria', nome: { pt: 'Memória da vila', en: 'Village memory' }, desc: { pt: 'Fez a revisão do dia em 5 dias diferentes.', en: 'Did the daily review on 5 different days.' },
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

const rotuloProgresso = c => c.ganha ? L('Conquistada', 'Earned') : L(`${c.feitos} de ${c.total}`, `${c.feitos} of ${c.total}`);

// Seção do mapa com todas as conquistas e quanto falta para cada uma
export function secaoConquistas(C, st) {
  const lista = calcularConquistas(C, st);
  const n = lista.filter(c => c.ganha).length;
  return h('section', { class: 'conquistas', 'aria-labelledby': 'conq-t' },
    h('div', { class: 'conq-cab' }, h('h2', { id: 'conq-t' }, L('Conquistas', 'Achievements')),
      h('p', { class: 'small' }, L(`${n} de ${lista.length}. Marcam o caminho; não liberam nada.`, `${n} of ${lista.length}. They mark the path; they don't unlock anything.`))),
    h('ul', { class: 'conq-lista' }, lista.map(c => h('li', { class: `conq ${c.ganha ? 'ganha' : ''}` },
      selo(c, c.ganha),
      h('div', {}, h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en)),
        h('p', { class: 'conq-prog' }, rotuloProgresso(c),
          c.ganha ? null : h('span', { class: 'medida', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(100 * c.feitos / c.total)}%` }))))))));
}

// Cartão que aparece quando uma conquista nova chega (fim de missão ou de revisão)
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'conq-nova', role: 'status' },
    ...novas.map(c => h('div', { class: 'conq-nova-item' }, selo(c, true),
      h('div', {}, h('p', { class: 'kicker' }, L('Nova conquista', 'New achievement')), h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en))))));
}
