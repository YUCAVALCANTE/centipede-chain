// Centipede.chain: revisão espaçada e meta semanal.
// As perguntas saem das lições já concluídas (as de escolha e as de número; as bancadas ficam nas próprias lições).
// Caixas de Leitner: acertar empurra a pergunta para mais longe (1, 3, 7, 16 e 35 dias); errar a traz de volta.
import { t, tx, L } from './i18n.js';
import { h, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirLicao } from './licao.js';
import { ev } from './metricas.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

export const INTERV = [1, 1, 3, 7, 16, 35];
const POR_SESSAO = 5;
const diaDe = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

function semente(str) { let x = 0; for (const c of str) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => ((x = (x * 1103515245 + 12345) >>> 0) / 2 ** 32); }
const embaralhar = (lista, chave) => { const r = semente(chave); return lista.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]); };

export function itensDisponiveis(C) {
  const st = E.estado();
  const itens = [];
  for (const lid of C.ordem) {
    const def = C.licoes[lid], reg = st.licoes[lid];
    if (!def || !reg?.concluida) continue;
    const desde = reg.concluidaEm ? diaDe(reg.concluidaEm) : E.hoje() - 1;
    (def.exercicios || []).forEach(ex => {
      if (!['escolha', 'numero'].includes(ex.tipo)) return;
      itens.push({ id: `ex:${ex.id}`, lid, def, desde, ex });
    });
  }
  return itens;
}

export function itensDevidos(C) {
  const d = E.hoje(), rev = E.estado().revisao || {};
  return itensDisponiveis(C)
    .filter(i => { const r = rev[i.id]; return r ? d - r.t >= INTERV[r.b] : d - i.desde >= 1; })
    .sort((a, b) => ((rev[a.id]?.b ?? -1) - (rev[b.id]?.b ?? -1)) || ((rev[a.id]?.t ?? a.desde) - (rev[b.id]?.t ?? b.desde)));
}

export function proximaRevisaoEm(C) {
  const d = E.hoje(), rev = E.estado().revisao || {};
  const prazos = itensDisponiveis(C).map(i => { const r = rev[i.id]; return r ? r.t + INTERV[r.b] - d : i.desde + 1 - d; });
  return prazos.length ? Math.max(0, Math.min(...prazos)) : null;
}

function montarSessao(C) {
  const dev = itensDevidos(C);
  if (dev.length) return { fila: dev.slice(0, POR_SESSAO), treino: false };
  return { fila: embaralhar(itensDisponiveis(C), String(Date.now())).slice(0, POR_SESSAO), treino: true };
}

// ---------- cartão do mapa: revisão do dia + meta semanal ----------
const textoMeta = (meta, feitos) => meta
  ? L(`Esta semana: ${Math.min(feitos, meta)} de ${meta} dias`, `This week: ${Math.min(feitos, meta)} of ${meta} days`) + (feitos >= meta ? L(' · meta batida!', ' · goal reached!') : '')
  : L('Sem meta. Se quiser, escolha quantos dias por semana quer visitar a vila; ninguém cobra.', 'No goal. If you like, pick how many days a week you want to visit the village; nobody keeps score.');

export function cartaoRevisao(C) {
  const disp = itensDisponiveis(C);
  const dev = itensDevidos(C);
  const st = E.estado();
  const meta = st.meta?.porSemana || 0;
  const feitos = E.diasNaSemana();
  const pontos = h('span', { class: 'meta-pontos', 'aria-hidden': 'true' });
  const txt = h('span', { class: 'meta-txt' });
  const desenharMeta = m => {
    txt.textContent = textoMeta(m, feitos);
    limpar(pontos).append(...Array.from({ length: m }, (_, i) => h('i', { class: i < feitos ? 'on' : '' })));
  };
  const sel = h('select', { id: 'meta-semana' },
    [0, 1, 2, 3, 5].map(n => h('option', { value: n, selected: n === meta }, n ? L(`${n} ${n === 1 ? 'dia' : 'dias'} por semana`, `${n} ${n === 1 ? 'day' : 'days'} a week`) : L('Sem meta', 'No goal'))));
  sel.addEventListener('change', () => { const m = Number(sel.value); E.definirMeta(m); desenharMeta(m); anunciar(txt.textContent); });
  desenharMeta(meta);

  let corpo;
  if (dev.length) {
    const n = Math.min(dev.length, POR_SESSAO);
    corpo = [h('p', {}, h('b', {}, L(`${n} ${n === 1 ? 'pergunta' : 'perguntas'} para hoje.`, `${n} ${n === 1 ? 'question' : 'questions'} for today.`)), ' ',
      L('Lembrar depois de alguns dias é o que faz a ideia ficar.', 'Remembering after a few days is what makes an idea stick.')),
    h('a', { class: 'btn primario', href: '#/revisao' }, L('Começar a revisão', 'Start the review'))];
  } else if (disp.length) {
    const em = proximaRevisaoEm(C);
    corpo = [h('p', {}, em > 0 ? L(`Nada vence hoje. A próxima pergunta volta em ${em} ${em === 1 ? 'dia' : 'dias'}.`, `Nothing is due today. The next question comes back in ${em} ${em === 1 ? 'day' : 'days'}.`) : L('Nada vence hoje.', 'Nothing is due today.')),
      h('a', { class: 'btn alt mini', href: '#/revisao' }, L('Treinar mesmo assim', 'Practise anyway'))];
  } else {
    corpo = [h('p', {}, L('Conclua uma lição: as perguntas dela voltam aqui a partir de amanhã, em intervalos cada vez maiores.', 'Complete a lesson: its questions come back here from tomorrow, at growing intervals.'))];
  }
  return h('section', { class: 'revisao-cartao', 'aria-labelledby': 'rev-t' },
    h('div', { class: 'rev-corpo' }, h('h2', { id: 'rev-t' }, L('Revisão do dia', 'Daily review')), ...corpo),
    h('div', { class: 'meta-semana' }, h('label', { for: 'meta-semana' }, L('Meta semanal (opcional)', 'Weekly goal (optional)')), sel, pontos, txt));
}

// ---------- tela de revisão: a mesma tela focada das lições, com perguntas das lições concluídas ----------
export function telaRevisao(C, raiz, { aoSair }) {
  const { fila, treino } = montarSessao(C);
  if (!fila.length) {
    limpar(raiz).append(h('article', { class: 'pagina envelope' },
      h('a', { class: 'voltar', href: '#/' }, '← ', t('voltarMapa')),
      h('h1', { tabindex: '-1' }, L('Revisão', 'Review')),
      h('div', { class: 'vazio' }, h('p', {}, L('Ainda não há o que revisar. Conclua uma lição: as perguntas dela voltam aqui a partir de amanhã, em intervalos cada vez maiores.', 'Nothing to review yet. Complete a lesson: its questions come back here from tomorrow, at growing intervals.')),
        h('a', { class: 'btn primario', href: '#/' }, t('voltarMapa')))));
    return () => {};
  }
  const def = {
    id: 'revisao', tipo: 'revisao', titulo: treino ? { pt: 'Treino livre', en: 'Free practice' } : { pt: 'Revisão do dia', en: 'Daily review' },
    exercicios: fila.map(it => ({ ...it.ex, pistas: it.ex.pistas, _item: it.id, _origem: it.def.titulo, quem: it.ex.quem || it.def.quem })),
  };
  let acertos = 0;
  return abrirLicao(def, raiz, {
    C, mundo: tx(def.titulo), aoSair,
    revisao: {
      aoResponder: (ex, ok) => { if (ok) acertos++; if (!treino) E.responderRevisao(ex._item, ok); },
      aoFim: ({ palco, botao, perguntas }) => {
        const antes = idsGanhas(C, E.estado());
        if (!treino) E.concluirRevisao(); else { E.registrarAtividade(); E.salvar(); }
        if (acertos) E.ganharXP(acertos * 5);
        ev('treino', { acertou: acertos === perguntas, detalhe: `${acertos}/${perguntas}${treino ? ':livre' : ''}` });
        const novas = novasDesde(C, E.estado(), antes);
        const em = proximaRevisaoEm(C);
        limpar(palco).append(h('section', { class: 'fim-licao' },
          h('p', { class: 'kicker' }, treino ? L('Treino feito', 'Practice done') : L('Revisão feita', 'Review done')),
          h('h2', { tabindex: '-1' }, L(`De primeira: ${acertos} de ${perguntas}`, `First try: ${acertos} of ${perguntas}`)),
          h('p', {}, acertos === perguntas
            ? L('Tudo de primeira. As próximas voltas ficam mais espaçadas.', 'All first time. The next rounds will be further apart.')
            : L('O que escapou volta amanhã. Não é castigo: é assim que a memória firma.', 'What slipped comes back tomorrow. It is not a penalty: that is how memory sets.')),
          acertos ? h('p', { class: 'fim-bonus' }, `+${acertos * 5} XP`) : null,
          em != null ? h('p', { class: 'small' }, em > 0 ? L(`Próxima revisão em ${em} ${em === 1 ? 'dia' : 'dias'}.`, `Next review in ${em} ${em === 1 ? 'day' : 'days'}.`) : L('Ainda há perguntas vencidas para hoje.', 'There are still questions due today.')) : null,
          avisoNovas(novas)));
        palco.querySelector('h2').focus();
        anunciar(L('Revisão feita', 'Review done'));
        botao(t('voltarMapa'), () => aoSair());
      },
    },
  });
}
