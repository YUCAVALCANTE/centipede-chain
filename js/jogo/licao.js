// Centipede.chain: a lição em tela focada, como no Coral.py e no Silk.web.
// Um passo por vez: primeiro os cartões da ideia ("Entendi"), depois os exercícios ("Verificar").
// Barra de progresso no topo, botão fixo embaixo, pistas em três degraus e "Revisar conceito" sempre à mão.
// Errou de primeira? A explicação aparece e a pergunta volta no fim da lição, uma vez. Antes de cada bancada,
// a pessoa prevê o resultado e diz quanta certeza tem (prever antes de ver é o que mais ensina, Hundhausen 2002).
import { oiDaTela } from './espera.js';
import { t, tx, L } from './i18n.js';
import { h, limpar, anunciar, rico, fala, retrato, posar, preparar } from './ui.js';
import { centopeia, reagir, segmentosDe } from './centopeia.js';
import { azulejo } from './azulejo.js';
import { impressaoDe, marcasDe } from './corrente.js';
import { criarBancada } from './bancadas.js';
import { som } from './audio.js';
import { vozDoBicho } from './voz.js';
import * as E from './estado.js';
import { conferirNumero, XP, nivelPorXP } from './logica.js';
import { ev } from './metricas.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

// ---------- peças ----------
const textos = o => [].concat(o).filter(Boolean).map(p => rico(p));

function cartaoIdeia(c, def, k, total) {
  const quem = c.quem || def.quem || 'centipede';
  return h('section', { class: 'cartao-ideia' },
    h('p', { class: 'kicker' }, L('Nova ideia', 'New idea'), ` · ${k + 1}/${total}`),
    c.titulo ? h('h2', {}, tx(c.titulo)) : null,
    fala(quem, ['', 'olha', ''][k % 3], ...textos(c.texto)),
    c.termo ? h('aside', { class: 'termo-novo' }, h('p', { class: 'termo-rot' }, L('Palavra nova', 'New word')),
      h('p', {}, h('b', {}, tx(c.termo.termo)), ' · ', tx(c.termo.def))) : null,
    k === 0 ? simplificacao(def) : null);
}

// Toda situação avisa onde simplifica: a vila é inventada, os casos do Porto são resumos, e cada bancada diz o que é
// diferente numa rede de verdade.
const hash = () => L('aqui a impressão tem 4 sinais e a conta é didática; a SHA-\u2060256, usada de verdade, tem 64, e ninguém consegue achar duas iguais.', 'here the fingerprint has 4 characters and a teaching formula; SHA-\u2060256, used for real, has 64, and nobody can find two alike.');
const SIMPLIFICA = {
  impressao: hash, corrente: hash,
  prova: d => d.modo === 'sorteio' ? L('o sorteio real usa muitos participantes, punições e regras que variam de rede para rede.', 'real draws involve many participants, penalties and rules that vary from network to network.') : L('a conta aqui leva segundos; numa rede grande, máquinas do mundo todo tentam trilhões de números por segundo.', 'the sum here takes seconds; on a large network, machines worldwide try trillions of numbers a second.'),
  casas: () => L('a vila tem poucas casas e nenhum atraso; uma rede real pode ter milhares de cópias e recados que chegam fora de ordem.', 'the village has few houses and no delays; a real network may have thousands of copies and messages arriving out of order.'),
  consenso: () => L('aqui a votação tem uma rodada; os protocolos reais têm várias fases, assinaturas e prazos.', 'here the vote has one round; real protocols have several phases, signatures and time limits.'),
  selo: () => L('o selo é um desenho; assinaturas reais são contas com números enormes, feitas por programas revisados.', 'the seal is a drawing; real signatures are calculations with huge numbers, done by reviewed programs.'),
  custodia: () => L('os arranjos são exemplos; na vida real cada serviço tem as próprias regras de recuperação.', 'the set-ups are examples; in real life each service has its own recovery rules.'),
  contrato: () => L('aqui a regra são três peças; um contrato real é um programa, passa por auditoria e pode cobrar taxa para rodar.', 'here the rule has three pieces; a real contract is a program, goes through audits and may charge a fee to run.'),
  arvore: () => L('a árvore ajuda a pensar; uma decisão real também ouve pessoas, leis e orçamento.', 'the tree helps you think; a real decision also listens to people, laws and budgets.'),
  parecer: () => L('a nota segue uma régua do jogo; um parecer real é discutido por gente de várias áreas.', 'the score follows the game\'s own yardstick; a real verdict is debated by people from several fields.'),
};
function simplificacao(def, ex) {
  const f = ex?.bancada && SIMPLIFICA[ex.bancada.tipo];
  const txt = f ? f(ex.bancada) : (ex?._mundo || def.mundo) === '09' ? L('os casos são reais, resumidos, e foram conferidos em dezembro de 2026. Procure o que veio depois.', 'the cases are real, summarised, and were checked in December 2026. Look for what came later.')
    : L('a vila e as pessoas são inventadas, e a situação foi encurtada para mostrar uma ideia por vez.', 'the village and its people are made up, and the situation was shortened to show one idea at a time.');
  return h('p', { class: 'simplifica' }, h('b', {}, L('Onde simplificamos: ', 'Where we simplify: ')), txt);
}

// "Revisar conceito": abre os cartões da lição numa janela, sem sair do exercício
function abrirConceito(def) {
  const voltar = document.activeElement;
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const dlg = h('dialog', { class: 'ajustes conceito', 'aria-labelledby': 'cc-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'cc-t' }, tx(def.titulo)),
      h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    ...(def.cartoes || []).map((c, k) => cartaoIdeia(c, def, k, def.cartoes.length)));
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- o executor ----------
// def: a lição (ou uma lição sintética, na revisão). opts: { mundo, aoSair, proxima, revisao: { aoResponder(ex, ok), aoFim(placar) } }
export function abrirLicao(def, raiz, opts = {}) {
  const st = E.estado();
  const revisao = !!opts.revisao;
  const antesConq = idsGanhas(opts.C, st);
  const xpAntes = st.xp || 0;
  // a fila de passos: cartões, depois exercícios
  const fila = [...(def.cartoes || []).map((c, k) => ({ tipo: 'cartao', c, k })), ...(def.exercicios || []).map(ex => ({ tipo: 'ex', ex }))];
  let pos = revisao ? 0 : Math.min(E.licao(def.id).passo || 0, Math.max(0, fila.length - 1));
  let erros = 0, pistasUsadas = 0, acertosDePrimeira = 0, perguntas = 0, fim = false;
  if (!revisao) ev('licao_inicio', { licao: def.id });

  // topo da tela focada: a centopeia (só a parte da frente do caminho, curta) caminha sobre a fiada de azulejos, que vai sendo pintada a cada passo
  const barra = h('div', { class: 'foco-barra', role: 'progressbar', 'aria-label': L('Progresso da lição', 'Lesson progress'), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('i'));
  const contador = h('span', { class: 'foco-cont' });
  const bicho = centopeia({ n: 7, altura: 62, pelaCabeca: true, marcas: opts.C ? marcasDe(opts.C, E.concluida) : [], classe: 'foco-bicho' });
  bicho.addEventListener('click', () => { bicho.reagir('feliz'); vozDoBicho(); });
  const sair = () => { if (!revisao && !fim) E.salvarPasso(def.id, pos); opts.aoSair?.(); };
  const topo = h('header', { class: 'foco-topo' },
    h('div', { class: 'envelope foco-topo-linha' },
      h('button', { class: 'botao-icone foco-x', type: 'button', 'aria-label': revisao ? L('Sair da revisão', 'Leave the review') : L('Sair da lição (o progresso fica salvo)', 'Leave the lesson (progress is saved)'), onclick: sair }, '✕'),
      h('h1', { class: 'foco-titulo', tabindex: '-1' }, h('span', { class: 'foco-jogo' }, 'Centipede.chain', h('i', {}, ' / ')), h('span', {}, opts.mundo || tx(def.titulo))),
      contador),
    h('div', { class: 'envelope foco-trilho' }, bicho, barra));
  barra.style.setProperty('--passos', fila.length);
  const palco = h('div', { class: 'foco-palco', id: 'palco' });
  const retornoEl = h('div', { class: 'foco-retorno', 'aria-live': 'polite' });
  const aux = h('div', { class: 'foco-aux' });
  const principal = h('button', { class: 'btn primario foco-btn', type: 'button' });
  const rodape = h('footer', { class: 'foco-rodape' }, h('div', { class: 'envelope foco-rodape-linha' }, retornoEl, h('div', { class: 'foco-acoes' }, aux, principal)));
  // a lição acontece no lugar do mundo dela: o painel pintado fecha a parede atrás do quadro
  const lugar = h('div', { class: 'foco-lugar', 'aria-hidden': 'true' }, [1, 2, 3].map(() => h('img', { src: `img/arte/${opts.cena || 'm05'}.webp`, alt: '', width: 1440, height: 576 })));
  const ceu = h('div', { class: `foco-ceu ceu-${parseInt((opts.cena || 'm05').slice(1), 10) % 3}`, 'aria-hidden': 'true' }, h('div', { class: 'foco-parede' }));
  const tela = h('div', { class: `foco ${def.tipo === 'desafio' ? 'foco-desafio' : ''}` }, ceu, lugar, topo, h('div', { class: 'envelope foco-meio' }, palco), rodape);
  limpar(raiz).append(tela);
  document.body.classList.add('em-foco');
  oiDaTela(tela, () => [bicho, ...palco.querySelectorAll('.fala .retrato')], () => bicho.reagir('feliz'));
  // o chão da vila assenta no alto do rodapé, que cresce quando chega a explicação
  new ResizeObserver(() => tela.style.setProperty('--rodape', `${rodape.offsetHeight}px`)).observe(rodape);

  let acaoPrincipal = () => {}, quemFala = 'centipede';
  principal.addEventListener('click', () => acaoPrincipal());
  const teclas = e => {
    if (e.key === 'Enter' && !e.shiftKey && document.activeElement?.tagName === 'INPUT' && document.activeElement.type === 'text') { e.preventDefault(); if (!principal.disabled) acaoPrincipal(); }
  };
  tela.addEventListener('keydown', teclas);

  // a barra nunca anda para trás: a pergunta que volta no fim não aumenta o total
  const total = fila.length;
  function atualizarBarra() {
    const p = fim ? 100 : Math.round(Math.min(pos, total - (fila.length > total ? 1 : 0)) / total * 1000) / 10;
    barra.firstChild.style.width = `${p}%`;
    barra.setAttribute('aria-valuenow', String(Math.round(p)));
    bicho.irPara(p / 100);
    contador.textContent = fim ? '' : pos < total ? L(`Passo ${pos + 1} de ${total}`, `Step ${pos + 1} of ${total}`) : L('De novo, com calma', 'Once more, no rush');
  }
  function botao(texto, fn, { desligado = false } = {}) {
    principal.textContent = texto; principal.disabled = desligado; acaoPrincipal = fn;
  }
  function limparRetorno() { rodape.classList.remove('ok', 'nao'); limpar(retornoEl); }
  function mostrarRetorno(ok, titulo, ...linhas) {
    // quem fez a pergunta reage: na própria fala e aqui embaixo, onde a pessoa está olhando
    const pose = ok ? 'feliz' : 'susto';
    posar(palco.querySelector('.exercicio > .fala .retrato'), quemFala, pose);
    rodape.classList.remove('ok', 'nao'); rodape.classList.add(ok ? 'ok' : 'nao');
    limpar(retornoEl).append(h('div', { class: 'ret-quem', 'aria-hidden': 'true' }, retrato(quemFala, pose), h('span', { class: 'ret-icone' }, ok ? '✓' : '!')),
      h('div', {}, h('p', { class: 'ret-titulo' }, titulo), ...linhas.filter(Boolean).map(x => x instanceof Node ? x : rico(x))));
  }
  function avancar() {
    pos++;
    if (!revisao) E.salvarPasso(def.id, Math.min(pos, (def.cartoes || []).length + (def.exercicios || []).length - 1));
    if (pos >= fila.length) concluir(); else mostrar();
  }

  function mostrar() {
    limparRetorno(); limpar(aux);
    atualizarBarra();
    const passo = fila[pos];
    palco.classList.remove('entra'); void palco.offsetWidth; palco.classList.add('entra');
    if (passo.tipo === 'cartao') {
      limpar(palco).append(cartaoIdeia(passo.c, def, passo.k, def.cartoes.length));
      botao(L('Entendi', 'Got it'), () => { som('virar'); avancar(); });
    } else mostrarExercicio(passo);
    palco.querySelector('h2, .fala-balao p')?.setAttribute('tabindex', '-1');
    (palco.querySelector('h2') || palco.querySelector('.fala-balao p'))?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }

  // ---------- exercícios ----------
  function mostrarExercicio(passo) {
    const ex = passo.ex;
    const quem = quemFala = ex.quem || def.quem || 'centipede';
    preparar(quem);
    let errouAqui = false, nPista = 0, feito = false;
    const pistasEl = h('div', { class: 'pistas', 'aria-live': 'polite' });
    const pistas = ex.pistas || [];
    const btnPista = h('button', { class: 'btn alt mini', type: 'button', onclick: () => {
      if (nPista >= pistas.length) return;
      const ult = nPista === pistas.length - 1;
      pistasEl.append(h('div', { class: `pista ${ult ? 'pista-exemplo' : ''}` }, h('p', { class: 'pista-rot' }, ult ? L('Exemplo resolvido', 'Worked example') : L(`Pista ${nPista + 1}`, `Hint ${nPista + 1}`)), rico(pistas[nPista])));
      nPista++; pistasUsadas++; som('clique');
      btnPista.textContent = L(`Ver pista (${nPista}/${pistas.length})`, `Show hint (${nPista}/${pistas.length})`);
      btnPista.disabled = nPista >= pistas.length;
      ev('resposta', { licao: def.id, exercicio: ex.id, detalhe: `pista${nPista}` });
    } }, L(`Ver pista (0/${pistas.length})`, `Show hint (0/${pistas.length})`));
    if (pistas.length) aux.append(btnPista);
    if (!revisao && def.cartoes?.length) aux.append(h('button', { class: 'btn alt mini', type: 'button', onclick: () => abrirConceito(def) }, L('Revisar conceito', 'Review concept')));

    const kicker = ex.previsao ? L('Preveja e teste', 'Predict and test') : ex.tipo === 'bancada' ? L('Na bancada', 'At the bench') : L('Pratique', 'Practice');
    const cab = [h('p', { class: 'kicker' }, revisao && ex._origem ? `${L('Revisão', 'Review')} · ${tx(ex._origem)}` : kicker),
      fala(quem, ex.tipo === 'bancada' ? 'olha' : '', ...textos(ex.pergunta))];
    const corpo = h('div', { class: 'ex-corpo' });
    limpar(palco).append(h('section', { class: `exercicio ex-${ex.tipo}`, 'data-ex': ex.id || '' }, ...cab, corpo, pistasEl, ex.tipo === 'bancada' || !def.cartoes?.length ? simplificacao(def, ex) : null));

    // detalhe = em que ponto a pessoa errou (ex.: "ordenar:3/5"); vai junto da resposta errada,
    // nunca como tipo 'erro', que é reservado a falhas do jogo e soa o alarme da checagem diária
    const registrar = (ok, detalhe) => {
      perguntas += passo.repetida ? 0 : 1;
      if (!passo.repetida && ok && !errouAqui) acertosDePrimeira++;
      ev('resposta', { licao: def.id, exercicio: ex.id, acertou: ok, detalhe: ok ? undefined : detalhe || 'resposta' });
      opts.revisao?.aoResponder?.(ex, ok && !errouAqui && !passo.repetida);
    };
    const acertou = fb => {
      if (feito) return; feito = true; btnPista.hidden = true;
      registrar(true);
      som('ok'); reagir(bicho, 'feliz');
      mostrarRetorno(true, [L('Isso!', 'That\'s it!'), L('Mandou bem!', 'Nice!'), L('Exato!', 'Exactly!')][pos % 3], fb, ex.explicacao);
      anunciar(L('Resposta certa.', 'Correct answer.'));
      botao(L('Continuar', 'Continue'), () => avancar());
      principal.focus();
    };
    const errou = (fb, detalhe) => {
      erros++;
      if (!errouAqui) { errouAqui = true; registrar(false, detalhe); }
      som('erro');
      return fb;
    };

    if (ex.tipo === 'escolha') {
      let escolhida = null;
      const grupo = h('div', { class: 'opcoes', role: 'radiogroup', 'aria-label': L('Alternativas', 'Options') });
      const botoes = ex.opcoes.map((o, i) => {
        const b = h('button', { class: 'opcao', type: 'button', role: 'radio', 'aria-checked': 'false', onclick: () => escolher(i) },
          h('span', { class: 'opcao-n', 'aria-hidden': 'true' }, i + 1), rico(o.texto, 'span'));
        grupo.append(b); return b;
      });
      grupo.addEventListener('keydown', e => {
        const n = Number(e.key);
        if (n >= 1 && n <= botoes.length) { e.preventDefault(); escolher(n - 1); botoes[n - 1].focus(); }
        if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault();
          const atual = Math.max(0, botoes.indexOf(document.activeElement));
          const k = (atual + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : botoes.length - 1)) % botoes.length;
          botoes[k].focus(); escolher(k);
        }
      });
      function escolher(i) {
        if (feito) return;
        escolhida = i; som('clique');
        botoes.forEach((b, k) => { b.setAttribute('aria-checked', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
        principal.disabled = false;
      }
      botoes.forEach((b, k) => { b.tabIndex = k === 0 ? 0 : -1; });
      corpo.append(grupo);
      botao(L('Verificar', 'Check'), () => {
        if (escolhida == null || feito) return;
        const o = ex.opcoes[escolhida];
        if (o.ok) { botoes[escolhida].classList.add('certa'); botoes.forEach(b => b.setAttribute('aria-disabled', 'true')); acertou(o.fb); return; }
        botoes[escolhida].classList.add('errada');
        const fb = errou(o.fb, `opcao${escolhida}`);
        const certa = ex.opcoes.findIndex(x => x.ok);
        feito = true; btnPista.hidden = true;
        botoes[certa].classList.add('era-certa');
        botoes.forEach(b => b.setAttribute('aria-disabled', 'true'));
        // a certa fica marcada na própria placa; a tela sobe para as respostas continuarem à vista
        mostrarRetorno(false, L('Não foi dessa vez', 'Not this time'), fb, ex.explicacao);
        botoes[Math.min(certa, escolhida)].scrollIntoView({ block: 'start' });
        anunciar(L(`Resposta errada. A certa é a ${certa + 1}: ${tx(ex.opcoes[certa].texto)}`, `Wrong answer. The right one is ${certa + 1}: ${tx(ex.opcoes[certa].texto)}`).replace(/\*\*/g, ''));
        reagir(bicho, 'erro');
        repetirDepois(passo);
        botao(L('Continuar', 'Continue'), () => avancar());
        principal.focus();
      }, { desligado: true });
    } else if (ex.tipo === 'numero') {
      const id = `num-${Math.random().toString(36).slice(2, 7)}`;
      const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'campo-num', 'aria-describedby': `${id}-d` });
      inp.addEventListener('input', () => { principal.disabled = !inp.value.trim(); });
      corpo.append(h('p', { class: 'campo' }, h('label', { for: id }, t('suaResposta')), inp,
        ex.unidade ? h('span', { class: 'unidade' }, tx(ex.unidade)) : null),
        h('p', { class: 'small', id: `${id}-d` }, L('Só o número. Aperte Enter para verificar.', 'Just the number. Press Enter to check.')));
      let tentativas = 0;
      botao(L('Verificar', 'Check'), () => {
        if (feito) return;
        const c = conferirNumero(inp.value, ex);
        if (c.motivo === 'invalido') { mostrarRetorno(false, t('quase'), t('numeroInvalido')); return; }
        if (c.ok) { inp.setAttribute('aria-invalid', 'false'); acertou(null); return; }
        tentativas++;
        const fb = errou(c.erro ? c.erro.fb : L('Ainda não. Refaça a conta passo a passo.', 'Not yet. Redo the count step by step.'), c.motivo);
        inp.setAttribute('aria-invalid', 'true');
        if (tentativas < 2) { mostrarRetorno(false, L('Quase lá, tente de novo', 'Almost, try again'), fb, pistas.length && !nPista ? L('Se quiser, abra uma pista.', 'Open a hint if you like.') : null); inp.select(); return; }
        feito = true; inp.readOnly = true; btnPista.hidden = true;
        mostrarRetorno(false, L('Vamos ver a resposta', 'Let\'s see the answer'), fb, h('p', {}, h('b', {}, L('Resposta: ', 'Answer: ')), String(ex.valor).replace('.', L(',', '.'))), ex.explicacao);
        reagir(bicho, 'erro');
        repetirDepois(passo);
        botao(L('Continuar', 'Continue'), () => avancar());
        principal.focus();
      }, { desligado: true });
      setTimeout(() => inp.focus(), 50);
    } else if (ex.tipo === 'bancada') {
      const montarBancada = () => {
        const b = criarBancada(ex.bancada, {
          aoMeta: () => { if (!feito) acertou(null); },
          aoErro: d => { errou(null, d || 'bancada'); },
        });
        corpo.append(h('div', { class: 'bancada' }, b.el));
        if (b.pronta() && !feito) botao(L('Continuar', 'Continue'), () => { if (!feito) { feito = true; registrar(true); } avancar(); });
        else botao(L('Falta cumprir a meta', 'Goal still to do'), () => {}, { desligado: true });
      };
      if (ex.previsao) {
        // previsão com grau de certeza antes de mexer
        const p = ex.previsao;
        let op = null, conf = null;
        const nome = `pv-${Math.random().toString(36).slice(2, 7)}`;
        const ops = h('fieldset', { class: 'previsao-ops' }, h('legend', {}, rico(p.pergunta, 'span')),
          p.opcoes.map((o, i) => h('label', { class: 'pv-op' }, h('input', { type: 'radio', name: nome, value: i, onchange: () => { op = i; som('clique'); pronto(); } }), rico(o, 'span'))));
        const certezas = h('fieldset', { class: 'previsao-conf' }, h('legend', {}, t('certeza')),
          [1, 2, 3].map(c => h('label', { class: 'pv-conf' }, h('input', { type: 'radio', name: `${nome}-c`, value: c, onchange: () => { conf = c; som('clique'); pronto(); } }), h('span', {}, t(`certeza${c}`)))));
        const caixa = h('div', { class: 'previsao' }, h('p', { class: 'previsao-rot' }, L('Antes de mexer, sua previsão', 'Before you touch anything, your prediction')), ops, certezas,
          h('p', { class: 'small' }, L('Errar a previsão não tira nada. É o jeito mais rápido de aprender.', 'A wrong prediction costs nothing. It is the fastest way to learn.')));
        corpo.append(caixa);
        const pronto = () => { principal.disabled = op == null || conf == null; };
        botao(L('Registrar previsão', 'Record prediction'), () => {
          if (op == null || conf == null) return;
          const certa = op === p.certa;
          E.registrarPrevisao(ex.id, conf, certa);
          caixa.querySelectorAll('input').forEach(i => { i.disabled = true; });
          // a pergunta sai de cena: fica só o que a pessoa previu e o que aconteceu
          ops.hidden = certezas.hidden = caixa.querySelector('.small').hidden = true;
          caixa.append(h('p', { class: 'previsao-foi' }, rico(p.pergunta, 'span'), ' ', h('b', {}, tx(p.opcoes[op])), ` (${t(`certeza${conf}`).toLowerCase()})`), h('div', { class: `previsao-ret ${certa ? 'ok' : 'nao'}`, role: 'status' },
            h('b', {}, certa ? L('Sua previsão bateu.', 'Your prediction was right.') : conf === 3 ? L('Você tinha certeza e não bateu. Ótimo: essa surpresa é a que mais ensina.', 'You were sure and it didn\'t match. Great: that surprise teaches the most.') : L('Sua previsão não bateu, e tudo bem.', 'Your prediction didn\'t match, and that\'s fine.')),
            ' ', rico(p.explica, 'span')));
          som(certa ? 'ok' : 'passo');
          montarBancada();
          corpo.querySelector('.bancada')?.scrollIntoView({ behavior: document.documentElement.classList.contains('sem-movimento') ? 'auto' : 'smooth', block: 'start' });
        }, { desligado: true });
      } else montarBancada();
    }
  }

  function repetirDepois(passo) {
    if (passo.repetida || revisao) return;
    fila.push({ ...passo, repetida: true });
    atualizarBarra();
  }

  // ---------- fim ----------
  function concluir() {
    fim = true;
    atualizarBarra();
    limparRetorno(); limpar(aux);
    if (revisao) { opts.revisao.aoFim?.({ acertosDePrimeira, perguntas, palco, botao, aux }); return; }
    const semErro = erros === 0;
    const primeira = E.concluirLicao(def.id, { semErro, pistas: pistasUsadas });
    const ganho = primeira ? (def.tipo === 'desafio' ? XP.desafio : XP.licao) + (semErro ? XP.semErro : 0) : XP.revisao;
    E.ganharXP(ganho);
    ev('licao_fim', { licao: def.id, acertou: semErro, detalhe: `erros${erros}:pistas${pistasUsadas}` });
    const nAntes = nivelPorXP(xpAntes).nivel, nDepois = nivelPorXP(E.estado().xp).nivel;
    const novas = novasDesde(opts.C, E.estado(), antesConq);
    const marca = impressaoDe(opts.C, def.id);
    limpar(palco).append(h('section', { class: 'fim-licao' },
      h('figure', { class: 'fim-peca' }, azulejo(marca, { classe: 'queimando', nitidez: 2 }),
        h('figcaption', {}, L('Sua peça na parede', 'Your tile on the wall'), ' ', h('code', {}, marca))),
      h('div', { class: 'fim-centopeia', 'aria-hidden': 'true' }, centopeia({ n: segmentosDe(opts.C.ordem.filter(E.concluida).length, opts.C.ordem.length), marcas: marcasDe(opts.C, E.concluida), altura: 170, pos: .5, ergue: 1 })),
      h('p', { class: 'kicker' }, def.tipo === 'desafio' ? L('Desafio vencido', 'Challenge beaten') : L('Lição concluída', 'Lesson complete')),
      h('h2', { tabindex: '-1' }, tx(def.titulo)),
      h('ul', { class: 'fim-placar' },
        h('li', {}, h('b', {}, `+${ganho}`), h('span', {}, 'XP')),
        h('li', {}, h('b', {}, `${acertosDePrimeira}/${perguntas}`), h('span', {}, L('de primeira', 'first try'))),
        h('li', {}, h('b', {}, String(E.sequencia())), h('span', {}, L('dias seguidos', 'day streak')))),
      def.tipo === 'desafio' && primeira ? h('p', { class: 'fim-camara', role: 'status' }, opts.proxima
        ? L('O painel deste lugar está completo, e o seguinte acaba de ganhar cor na parede.', 'This place\'s panel is complete, and the next one has just gained colour on the wall.')
        : L('A parede inteira da vila está pintada.', 'The whole village wall is painted.')) : null,
      semErro && primeira ? h('p', { class: 'fim-bonus' }, L(`Sem nenhum erro: +${XP.semErro} XP de bônus.`, `Not a single mistake: +${XP.semErro} bonus XP.`)) : null,
      nDepois > nAntes ? h('p', { class: 'fim-nivel', role: 'status' }, L(`Subiu para o nível ${nDepois}: ${nomeNivel(nDepois)}!`, `Up to level ${nDepois}: ${nomeNivel(nDepois)}!`)) : null,
      def.diario ? h('aside', { class: 'fim-diario' }, h('p', { class: 'termo-rot' }, L('Para o caderno', 'For your notebook')), rico(def.diario)) : null,
      avisoNovas(novas)));
    setTimeout(() => { som(nDepois > nAntes ? 'nivel' : novas.length ? 'conquista' : 'fim'); reagir(bicho, 'festa'); }, 120);
    setTimeout(() => { if (bicho.isConnected) vozDoBicho(); }, 1900); // depois da música, o bicho comemora
    anunciar(L('Lição concluída.', 'Lesson complete.'));
    palco.querySelector('h2').focus({ preventScroll: true });
    aux.append(h('button', { class: 'btn alt mini', type: 'button', onclick: () => opts.aoSair?.() }, t('voltarMapa')));
    if (opts.proxima) botao(L('Próxima lição', 'Next lesson'), () => opts.proxima());
    else botao(L('Voltar ao mapa', 'Back to the map'), () => opts.aoSair?.());
  }

  mostrar();
  return () => { document.body.classList.remove('em-foco'); };
}

// Nomes dos níveis: o caminho de um azulejo, do barro ao painel
const NIVEIS = {
  pt: ['Barro', 'Biscoito', 'Esmalte', 'Risco a carvão', 'Primeira aguada', 'Azul-cobalto', 'Peça queimada', 'Fiada', 'Painel', 'Mestre azulejeiro'],
  en: ['Clay', 'Bisque', 'Glaze', 'Charcoal outline', 'First wash', 'Cobalt blue', 'Fired tile', 'Row', 'Panel', 'Master tile painter'],
};
export const nomeNivel = n => { const l = L(NIVEIS.pt, NIVEIS.en); return l[Math.min(n, l.length) - 1]; };
