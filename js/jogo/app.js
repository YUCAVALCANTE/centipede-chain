// Centipede.chain: entrada do jogo. O endereço raiz abre a vila: a paisagem em azulejo com a centopeia viva, o letreiro
// "Começar a jornada" e a parede com os 10 lugares. Cada lição concluída vira uma peça pintada, encadeada na anterior.
// Telas: #/ (início e mapa), #/licao/<id>, #/revisao, #/caderno, #/colecao, #/diagnostico, #/certificado.
import { aindaFechada } from './cuidados.js';
import { t, tx, L, setLang, getLang } from './i18n.js';
import { h, s, anunciar, limpar, rico, cliqueSeparado } from './ui.js';
import * as E from './estado.js';
import { abrirLicao, nomeNivel } from './licao.js';
import { nivelPorXP, calibracao } from './logica.js';
import { cartaoRevisao, telaRevisao, itensDevidos } from './revisao.js';
import { secaoConquistas, calcularConquistas } from './conquistas.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';
import { iniciarMetricas } from './metricas.js';
import { telaCertificado, cursoCompleto } from './certificado.js';
import { som, ligarSom, somLigado } from './audio.js';
import { vozDoBicho, ligarVoz, vozLigada } from './voz.js';
import { centopeia, segmentosDe } from './centopeia.js';
import { azulejo } from './azulejo.js';
import { impressaoDe, marcasDe } from './corrente.js';

const raiz = document.getElementById('app');
const CHAVE_IDIOMA = 'code-fauna-idioma'; // a mesma da ementa e do hub: o idioma acompanha a pessoa
let C = null, encerrarTela = null;

async function carregarConteudo() {
  const base = new URL('../../conteudo/', import.meta.url);
  const pega = async u => { const r = await fetch(new URL(u, base)); if (!r.ok) throw new Error(u); return r.json(); };
  const j = await pega('mundos.json');
  const ordem = j.mundos.flatMap(m => [...m.licoes, m.desafio]);
  const lista = await pega('licoes.json');
  return { mundos: j.mundos, licoes: Object.fromEntries(lista.map(l => [l.id, l])), ordem };
}

function aplicarAjustes() {
  const a = E.estado().ajustes;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raizDoc = document.documentElement.classList;
  raizDoc.toggle('texto-maior', !!a.textoMaior);
  raizDoc.toggle('alto-contraste', !!a.contraste);
  raizDoc.toggle('sem-movimento', a.animacoes === false || (a.animacoes == null && reduz));
  ligarSom(a.sons !== false);
  ligarVoz(a.somBicho ?? a.sons !== false); // quem já jogava sem som continua sem som
}

// O tamanho de uma peça da parede: 20 peças na largura da tela larga, 10 no celular. Tudo se alinha a esse rejunte.
function medirPeca() {
  const w = document.documentElement.clientWidth;
  const n = w < 760 ? 10 : 20;
  document.documentElement.style.setProperty('--peca', `${Math.min(76, Math.floor(w / n * 2) / 2)}px`);
}

function idiomaInicial() {
  const url = new URLSearchParams(location.search).get('lang');
  if (url === 'pt' || url === 'en') return url;
  const a = E.estado().ajustes.idioma;
  if (a) return a;
  try { const v = localStorage.getItem(CHAVE_IDIOMA); if (v === 'pt' || v === 'en') return v; } catch { /* sem armazenamento */ }
  return /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
}

function trocarIdioma(l) {
  setLang(l);
  E.ajustar('idioma', l);
  try { localStorage.setItem(CHAVE_IDIOMA, l); } catch { /* sem armazenamento */ }
  montarTopo();
  rota();
}

// ---------- estado derivado ----------
const feita = id => E.concluida(id);
const totalFeitas = () => C.ordem.filter(feita).length;
// Uma lição abre quando a anterior foi concluída (a primeira está sempre aberta)
const liberada = id => { const i = C.ordem.indexOf(id); return i <= 0 || feita(C.ordem[i - 1]); };
const proxima = () => C.ordem.find(id => !feita(id)) || null;
const mundoDe = id => C.mundos.find(m => m.licoes.includes(id) || m.desafio === id);
const idsMundo = m => [...m.licoes, m.desafio];
const completo = m => idsMundo(m).every(feita);
const rotuloMundo = m => `${t('mundo', { n: m.numero })} · ${tx(m.lugar)}`;
const cena = m => `m${m.numero}`;

// ---------- topo ----------
const trilha = (d, extra = {}) => s('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra });
const icone = (...filhos) => s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'ic' }, ...filhos);
const algumSom = () => somLigado() || vozLigada(); // o botão do topo cala tudo; na roda dentada cada um tem o seu
const ICONE_SOM = on => icone(s('path', { d: 'M4 9h4l5-4v14l-5-4H4z', fill: 'currentColor' }), trilha(on ? 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M16 9l5 6M21 9l-5 6'));
// Dias seguidos: uma fiada de elos, não um foguinho
const ICONE_ELOS = () => icone(trilha('M9 8H7a4 4 0 0 0 0 8h2M15 8h2a4 4 0 0 1 0 8h-2M8.5 12h7'));
function montarTopo() {
  const topo = document.getElementById('topo');
  const st = E.estado();
  const btnSom = h('button', { class: 'botao-icone som-btn', type: 'button', 'aria-pressed': String(algumSom()), 'aria-label': t('sons'), title: t('sons'), onclick: () => {
    const v = !algumSom(); ligarSom(v); ligarVoz(v); E.ajustar('sons', v); E.ajustar('somBicho', v); btnSom.setAttribute('aria-pressed', String(v)); limpar(btnSom).append(ICONE_SOM(v)); if (v) som('ok');
  } }, ICONE_SOM(algumSom()));
  limpar(topo).append(h('div', { class: 'envelope topo-linha' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/', 'aria-label': 'Centipede.chain' }, h('img', { src: 'img/icone-96.png', alt: '', width: 36, height: 36 }), h('span', { class: 'marca-txt', 'aria-hidden': 'true' }, 'Centipede', h('i', {}, '.chain'))),
    h('div', { class: 'controles' },
      h('span', { class: 'pilula xp-pil', title: 'XP' }, h('b', {}, String(st.xp || 0)), ' XP'),
      h('span', { class: 'pilula seq-pil', title: L('Dias seguidos', 'Day streak') }, ICONE_ELOS(),
        h('b', {}, String(E.sequencia())), h('span', { class: 'visualmente-oculto' }, L(' dias seguidos', ' day streak'))),
      btnSom,
      h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('ajustes'), title: t('ajustes'), onclick: abrirAjustes },
        icone(trilha('M4 7h9M19 7h1M4 17h1M11 17h9'), s('circle', { cx: 16, cy: 7, r: 2.6, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }), s('circle', { cx: 8, cy: 17, r: 2.6, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }))),
      botaoConta(),
      h('div', { class: 'idioma', role: 'group', 'aria-label': 'Idioma / Language' },
        ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => trocarIdioma(l) }, l.toUpperCase()))))));
}

function abrirAjustes() {
  const a = E.estado().ajustes;
  const voltar = document.activeElement;
  const caixa = (rotulo, valor, aoMudar) => h('label', { class: 'ajuste' },
    h('input', { type: 'checkbox', checked: valor, onchange: e => { aoMudar(e.target.checked); aplicarAjustes(); montarTopo(); } }), h('span', {}, rotulo));
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { class: 'btn perigo mini', type: 'button', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); montarTopo(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagarProgresso'));
  const fechar = () => { dlg.close(); dlg.remove(); if (voltar?.isConnected) voltar.focus?.(); else document.querySelector(`[aria-label="${t('ajustes')}"]`)?.focus(); };
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: () => fechar() }, '✕')),
    caixa(L('Sons do jogo', 'Game sounds'), somLigado(), v => { E.ajustar('somBicho', vozLigada()); E.ajustar('sons', v); }),
    caixa(L('Som do bicho', 'Animal sounds'), vozLigada(), v => { E.ajustar('somBicho', v); if (v) { ligarVoz(true); vozDoBicho(); } }),
    caixa(t('textoMaior'), !!a.textoMaior, v => E.ajustar('textoMaior', v)),
    caixa(t('contraste'), !!a.contraste, v => E.ajustar('contraste', v)),
    caixa(t('animacoes'), !document.documentElement.classList.contains('sem-movimento'), v => E.ajustar('animacoes', v)),
    caixa(L('Métricas anônimas', 'Anonymous metrics'), a.metricas !== false, v => E.ajustar('metricas', v)),
    h('p', { class: 'small aj-nota' }, L('Contam, sem nome nem conta, em que passo as pessoas param e que erro mais confunde, para melhorar as lições. Nada do que você digita é enviado. Com “Não rastrear” ligado no navegador, nada sai.', 'They count, with no name or account, where people stop and which mistake confuses most, to improve the lessons. Nothing you type is sent. With “Do Not Track” on in your browser, nothing is sent.')),
    h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- tela inicial + mapa ----------
const painel = (nome, classe = '', ansioso = false) => h('div', { class: `painel ${classe}`, 'aria-hidden': 'true' },
  h('img', { src: `img/arte/${nome}.webp`, alt: '', width: 1440, height: nome === 'abertura' ? 648 : 576, loading: ansioso ? 'eager' : 'lazy', decoding: 'async' }));

function telaInicio() {
  const st = E.estado();
  const prox = proxima();
  const def = prox ? C.licoes[prox] : null;
  const m = prox ? mundoDe(prox) : null;
  const nv = nivelPorXP(st.xp || 0);
  const feitas = totalFeitas();
  const comecou = feitas > 0 || Object.values(st.licoes).some(l => l.passo > 0);
  const devidas = itensDevidos(C).length;
  const conq = calcularConquistas(C, st);
  const n = segmentosDe(feitas, C.ordem.length);
  const bicho = centopeia({ n, marcas: marcasDe(C, feita), altura: 150, classe: 'viva', pos: .55 });
  const letreiro = h('section', { class: 'letreiro', 'aria-labelledby': 'jr-t' },
    def ? h('p', { class: 'kicker' }, comecou ? rotuloMundo(m) : L('Blockchain explicada, sem programar', 'Blockchain explained, no coding')) : h('p', { class: 'kicker' }, L('Os 10 lugares concluídos', 'All 10 places complete')),
    h('h2', { id: 'jr-t' }, def ? (comecou ? tx(def.titulo) : L('A vila que não perde a memória', 'The village that never forgets')) : L('A parede da vila está pintada!', 'The village wall is painted!')),
    comecou || !def ? null : h('p', {}, L('Dez lugares, da primeira linha do livro ao veredito: blockchain serve ou não serve?', 'Ten places, from the first line in the book to the verdict: is blockchain the right tool or not?')),
    h('a', { class: 'btn primario grande', href: def ? `#/licao/${prox}` : '#/certificado' }, def ? comecou ? L('Continuar a jornada', 'Continue the journey') : L('Começar a jornada', 'Start the journey') : L('Ver o certificado', 'See the certificate')),
    h('div', { class: 'nivel-linha' },
      h('p', {}, h('b', {}, L(`Nível ${nv.nivel}`, `Level ${nv.nivel}`)), ' · ', nomeNivel(nv.nivel)),
      h('div', { class: 'barra-xp', role: 'progressbar', 'aria-label': L('XP até o próximo nível', 'XP to next level'), 'aria-valuemin': '0', 'aria-valuemax': String(nv.faixa), 'aria-valuenow': String(nv.dentro) }, h('i', { style: `width:${Math.round((nv.dentro / nv.faixa) * 100)}%` })),
      h('p', { class: 'small' }, L(`${nv.dentro}/${nv.faixa} XP · ${feitas} de ${C.ordem.length} peças · ${E.sequencia()} ${E.sequencia() === 1 ? 'dia seguido' : 'dias seguidos'}`, `${nv.dentro}/${nv.faixa} XP · ${feitas} of ${C.ordem.length} tiles · ${E.sequencia()}-day streak`))));

  const atalho = (href, rot, extra = null) => h('li', {}, h('a', { class: 'atalho', href }, rot, extra));
  limpar(raiz).append(
    h('h1', { class: 'visualmente-oculto', tabindex: '-1' }, L('Centipede.chain: blockchain explicada, sem programar', 'Centipede.chain: blockchain explained, no coding')),
    h('section', { class: 'abertura' }, painel('abertura', 'alto', true), h('div', { class: 'palco-bicho' }, bicho), h('div', { class: 'rejunte', 'aria-hidden': 'true' }), letreiro),
    h('nav', { class: 'friso-atalhos', 'aria-label': L('Atalhos', 'Shortcuts') }, h('ul', { class: 'atalhos' },
      atalho('#/diagnostico', L('Já sei um pouco', 'I know a bit')),
      atalho('#/caderno', L('Caderno de conceitos', 'Concept notebook')),
      atalho('#/revisao', L('Revisão', 'Review'), devidas ? h('span', { class: 'contagem' }, String(Math.min(devidas, 5)), h('span', { class: 'visualmente-oculto' }, L(' para hoje', ' due today'))) : null),
      atalho('#/colecao', L(`Coleção · ${conq.filter(c => c.ganha).length}/${conq.length}`, `Collection · ${conq.filter(c => c.ganha).length}/${conq.length}`)))),
    cursoCompleto(C) ? h('div', { class: 'envelope' }, h('a', { class: 'faixa-cert', href: '#/certificado' }, L('Você concluiu os 10 mundos! Ver e emitir o certificado', 'You completed all 10 worlds! View and issue the certificate'))) : null,
    secaoMundos(n),
    h('div', { class: 'envelope' }, cartaoRevisao(C)),
    rodape());
  passear(prox);
  bicho.addEventListener('pointerenter', () => bicho.reagir('feliz'));
  bicho.addEventListener('click', () => { bicho.reagir('festa'); vozDoBicho(); });
}

// A centopeia anda pelo friso, da lição em que a pessoa estava da última vez até a de agora. Uma vez só, quando o friso aparece.
const CAMINHO = 'centipede-chain-caminho'; // só para saber de onde ela vem; não é progresso e não vai para a conta
const lerCaminho = () => { try { return localStorage.getItem(CAMINHO); } catch { return null; } };
const guardarCaminho = id => { try { localStorage.setItem(CAMINHO, id); } catch { /* sem armazenamento */ } };
function deOnde(prox, ids) {
  const antes = lerCaminho(), de = C.ordem.indexOf(antes);
  return de < 0 || de > C.ordem.indexOf(prox) ? ids.indexOf(prox) : Math.max(0, ids.indexOf(antes)); // de outro mundo, ela começa na ponta
}
function passear(prox) {
  const friso = raiz.querySelector('.passeio');
  if (!prox || !friso) return;
  const ids = idsMundo(mundoDe(prox)), fim = ids.indexOf(prox) / 4;
  if (!window.IntersectionObserver) { friso.firstChild.irPara(fim); guardarCaminho(prox); return; }
  const olho = new IntersectionObserver(v => {
    if (!v.some(x => x.isIntersecting)) return;
    olho.disconnect(); guardarCaminho(prox); setTimeout(() => friso.firstChild.irPara(fim), 350);
  }, { threshold: .6 });
  olho.observe(friso);
}

// ---------- o mapa: a parede da vila ----------
function secaoMundos(n) {
  const prox = proxima();
  return h('section', { class: 'mundos', 'aria-labelledby': 'mundos-t' },
    h('div', { class: 'mundos-cab envelope' },
      h('h2', { id: 'mundos-t' }, L('A parede da vila', 'The village wall')),
      h('p', {}, L('Cada lição concluída queima uma peça só sua, presa à anterior. A parede ganha cor na ordem do caminho, e a centopeia ganha segmentos.', 'Every completed lesson fires a tile of your own, linked to the one before. The wall gains colour along the way, and the centipede gains segments.'))),
    h('ol', { class: 'lista-mundos' }, C.mundos.map((m, k) => {
      const ids = idsMundo(m), aberto = liberada(ids[0]), aqui = ids.includes(prox) || (!prox && k === C.mundos.length - 1);
      const feitas = ids.filter(feita).length;
      const pos = Math.max(0, aqui && prox ? ids.indexOf(prox) : 4);
      return h('li', { class: `mundo ${completo(m) ? 'completo' : ''} ${aqui ? 'aqui' : ''} ${aberto ? '' : 'por-pintar'} ${aqui ? '' : 'recolhido'}`, id: `mundo-${m.numero}` },
        painel(cena(m)),
        h('div', { class: 'mundo-faixa' },
          h('div', { class: 'mundo-txt' },
            h('p', { class: 'mundo-n' }, t('mundo', { n: m.numero }), ' · ', tx(m.lugar)),
            h('h3', {}, tx(m.titulo)),
            h('p', { class: 'mundo-abertura' }, tx(m.abertura)),
            h('p', { class: 'mundo-prog' }, completo(m) ? L('Painel completo', 'Panel complete') : aberto ? L(`${feitas} de ${ids.length} peças`, `${feitas} of ${ids.length} tiles`) : L('Ganha cor quando o lugar anterior ficar pronto', 'Gains colour once the previous place is done'))),
          h('div', { class: 'mundo-fiada' },
            aqui ? h('div', { class: 'passeio', 'aria-hidden': 'true' }, centopeia({ n, marcas: marcasDe(C, feita), altura: 96, classe: 'viva', pos: (aqui && prox ? deOnde(prox, ids) : pos) / 4 })) : null,
            aqui ? null : botaoLicoes(m, ids.length),
            h('ol', { class: 'trilha', id: `trilha-${m.numero}` }, ids.map(id => itemLicao(id, id === prox))))));
    })));
}

// só o mundo em que a pessoa está fica aberto; os outros mostram uma faixa do painel e abrem as lições num clique
function botaoLicoes(m, n) {
  const rot = v => v ? L('Fechar as lições', 'Hide the lessons') : L(`Ver as ${n} lições`, `Show the ${n} lessons`);
  return h('button', { type: 'button', class: 'btn alt mini abre-licoes', 'aria-expanded': 'false', 'aria-controls': `trilha-${m.numero}`, onclick: e => {
    const v = !e.currentTarget.closest('.mundo').classList.toggle('recolhido');
    e.currentTarget.setAttribute('aria-expanded', String(v)); e.currentTarget.firstChild.textContent = rot(v);
  } }, rot(false), h('span', { class: 'visualmente-oculto' }, `: ${tx(m.titulo)}`));
}

function itemLicao(id, atual) {
  const def = C.licoes[id];
  const ok = feita(id), livre = liberada(id), desafio = def.tipo === 'desafio';
  const marca = impressaoDe(C, id);
  const estado = ok ? L('Concluída', 'Completed') : atual ? L(`Próxima · ${def.minutos} min`, `Up next · ${def.minutos} min`) : livre ? L(`Liberada · ${def.minutos} min`, `Unlocked · ${def.minutos} min`) : L('Ainda sem pintura', 'Not painted yet');
  const peca = h('span', { class: 'peca', 'aria-hidden': 'true' }, ok ? azulejo(marca) : null);
  const corpo = [peca, h('span', { class: 'trilha-txt' }, desafio ? h('span', { class: 'trilha-tag' }, L('Desafio', 'Challenge')) : null, h('b', {}, tx(def.titulo)),
    h('span', { class: 'trilha-estado' }, estado, ok ? h('code', { 'aria-hidden': 'true' }, ` ${marca}`) : null))];
  return h('li', { class: `trilha-item ${ok ? 'feita' : ''} ${atual ? 'atual' : ''} ${livre ? '' : 'trancada'} ${desafio ? 'desafio' : ''}` },
    livre ? h('a', { href: `#/licao/${id}` }, ...corpo) : h('span', { class: 'trilha-trancada' }, ...corpo));
}

function rodape() {
  return h('footer', { class: 'rodape-jogo' }, h('div', { class: 'envelope' },
    h('p', {}, L('Centipede.chain faz parte da Code Fauna: jogos gratuitos e open source para aprender tecnologia.', 'Centipede.chain is part of Code Fauna: free, open-source games to learn technology.')),
    h('p', {}, L('Aqui se explica como a tecnologia funciona. Nada neste jogo é recomendação de investimento.', 'This game explains how the technology works. Nothing here is investment advice.')),
    h('p', { class: 'rodape-links' },
      h('a', { href: 'ementa/' }, L('Ementa completa', 'Full syllabus')), ' · ',
      h('a', { href: '/code-fauna/privacidade/' + L('', '#en') }, L('Privacidade', 'Privacy')), ' · ',
      h('a', { href: '/code-fauna/termos/' + L('', '#en') }, L('Termos de uso', 'Terms of use')), ' · ',
      h('a', { href: 'https://github.com/YUCAVALCANTE/centipede-chain' }, 'GitHub'))));
}

// ---------- páginas do ateliê: caderno, coleção, diagnóstico ----------
const pagina = (titulo, lead, ...corpo) => limpar(raiz).append(h('div', { class: 'envelope folha-fora' }, h('article', { class: 'folha' },
  h('a', { class: 'voltar', href: '#/' }, '← ', t('voltarMapa')),
  h('h1', { tabindex: '-1' }, titulo), lead ? h('p', { class: 'lead' }, lead) : null, ...corpo)));

function telaCaderno() {
  const cal = calibracao(E.estado().previsoes || []);
  const nomes = [t('certeza1'), t('certeza2'), t('certeza3')];
  const comAlgo = C.mundos.filter(m => idsMundo(m).some(feita));
  const blocos = comAlgo.map(m => {
    const ids = idsMundo(m).filter(feita);
    const termos = ids.flatMap(id => (C.licoes[id].cartoes || []).filter(c => c.termo).map(c => c.termo));
    return h('section', { class: 'caderno-mundo' },
      // um livro aberto: à esquerda o lugar e as regras, à direita as palavras
      h('div', { class: 'caderno-pag' },
        h('div', { class: 'caderno-tira', 'aria-hidden': 'true' }, h('img', { src: `img/arte/${cena(m)}.webp`, alt: '', loading: 'lazy', width: 1440, height: 576 })),
        h('p', { class: 'mundo-n' }, t('mundo', { n: m.numero })), h('h2', {}, tx(m.lugar)),
        h('ul', { class: 'regras' }, ids.map(id => C.licoes[id].diario).filter(Boolean).map(r => rico(r, 'li')))),
      h('div', { class: 'caderno-pag' }, termos.length ? h('dl', { class: 'termos' }, termos.flatMap(tm => [h('dt', {}, tx(tm.termo)), h('dd', {}, tx(tm.def))])) : null));
  });
  pagina(L('Caderno de conceitos', 'Concept notebook'), L('As palavras e as regras de cada lição concluída, para consultar quando quiser.', 'The words and rules from each completed lesson, to look up whenever you like.'),
    ...(blocos.length ? blocos : [h('p', { class: 'vazio-txt' }, L('Página em branco: conclua a primeira lição para as palavras aparecerem aqui.', 'Blank page: complete the first lesson for its words to show up here.'))]),
    h('section', { class: 'calibracao', 'aria-labelledby': 'cal-t' },
      h('h2', { id: 'cal-t' }, L('Suas previsões', 'Your predictions')),
      cal.total ? h('table', { class: 'tab-dados' },
        h('caption', {}, L('Acertos por grau de certeza', 'Hits by level of confidence')),
        h('thead', {}, h('tr', {}, [L('Certeza', 'Confidence'), L('Previsões', 'Predictions'), L('Certas', 'Right')].map(c => h('th', { scope: 'col' }, c)))),
        h('tbody', {}, cal.niveis.map((nv, k) => h('tr', {}, h('th', { scope: 'row' }, nomes[k]), h('td', { class: 'num' }, nv.total), h('td', { class: 'num' }, nv.certas)))))
        : h('p', { class: 'vazio-txt' }, L('Antes de algumas bancadas você faz uma previsão. Aqui aparece o quanto a sua certeza combina com os acertos.', 'Before some benches you make a prediction. This is where you see how well your confidence matches your hits.')),
      cal.surpresas ? h('p', { class: 'small' }, L(`Surpresas que ensinaram (tinha certeza e não era): ${cal.surpresas}.`, `Surprises that taught you (sure, but it wasn't so): ${cal.surpresas}.`)) : null));
}

function telaColecao() { pagina(L('Coleção', 'Collection'), null, secaoConquistas(C, E.estado()), h('div', { class: 'cert-vila', 'aria-hidden': 'true' }, h('img', { src: 'img/arte/m02.webp', alt: '', width: 1440, height: 576 }))); }

// Diagnóstico "Já sei um pouco": duas perguntas de cada mundo anterior; com 3 de cada 4 certas, eles ficam concluídos.
function telaDiagnostico(alvo) {
  const k = C.mundos.findIndex(m => m.numero === alvo);
  if (k <= 0) {
    pagina(L('Já sei um pouco', 'I know a bit'), L('Escolha onde quer começar e responda duas perguntas de cada lugar anterior. Com 3 de cada 4 certas, eles ficam concluídos.', 'Choose where you want to start and answer two questions from each earlier place. With 3 out of every 4 right, they are marked complete.'),
      h('ul', { class: 'diag-lista' }, C.mundos.slice(1).map((m, i) => h('li', {}, h('a', { class: 'diag-op', href: `#/diagnostico/${m.numero}` },
        h('img', { src: `img/arte/${cena(m)}.webp`, alt: '', loading: 'lazy', width: 1440, height: 576 }),
        h('span', {}, h('b', {}, L(`Começar em: ${tx(m.lugar)}`, `Start at: ${tx(m.lugar)}`)), h('span', { class: 'small' }, L(`Mundo ${m.numero} · ${(i + 1) * 2} perguntas`, `World ${m.numero} · ${(i + 1) * 2} questions`))))))),
      h('p', { class: 'small' }, L('Errou? Nada se perde: você começa do Mundo 01, com tudo liberado em ordem.', 'Missed some? Nothing is lost: you start from World 01, in order.')));
    return null;
  }
  const exs = C.mundos.slice(0, k).flatMap(m => m.licoes.map(id => {
    const d = C.licoes[id], ex = d.exercicios.find(e => ['escolha', 'numero'].includes(e.tipo));
    return ex ? { ...ex, _origem: d.titulo, quem: ex.quem || d.quem, pistas: [] } : null;
  }).filter(Boolean).slice(0, 2));
  let certas = 0;
  return abrirLicao({ id: 'diagnostico', tipo: 'revisao', titulo: { pt: 'Diagnóstico', en: 'Placement test' }, exercicios: exs }, raiz, {
    C, mundo: L('Diagnóstico', 'Placement test'), cena: cena(C.mundos[k]), aoSair: () => { location.hash = '#/'; },
    revisao: {
      aoResponder: (ex, ok) => { if (ok) certas++; },
      aoFim: ({ palco, botao }) => {
        const passou = certas >= Math.ceil(exs.length * 0.75);
        if (passou) { E.liberarPorDiagnostico(C.mundos.slice(0, k).flatMap(idsMundo), alvo); E.ganharXP(10); }
        limpar(palco).append(h('section', { class: 'fim-licao' },
          h('p', { class: 'kicker' }, L('Diagnóstico', 'Placement test')),
          h('h2', { tabindex: '-1' }, L(`Você acertou ${certas} de ${exs.length}`, `You got ${certas} of ${exs.length}`)),
          h('p', {}, passou ? L(`Lugares anteriores concluídos. Você começa no Mundo ${alvo}, e as lições puladas continuam abertas para rever.`, `Earlier places marked complete. You start at World ${alvo}, and the skipped lessons stay open to revisit.`)
            : L('Ainda não deu para pular, e tudo bem: as primeiras lições levam poucos minutos.', 'Not enough to skip yet, and that is fine: the first lessons take just a few minutes.'))));
        palco.querySelector('h2').focus();
        som(passou ? 'fim' : 'passo');
        botao(passou ? L('Ir para o mapa', 'Go to the map') : L('Começar do Mundo 01', 'Start from World 01'), () => { location.hash = passou ? '#/' : `#/licao/${C.ordem[0]}`; });
      },
    },
  });
}

// ---------- rotas ----------
function rota() {
  encerrarTela?.(); encerrarTela = null;
  document.body.classList.remove('em-foco');
  const [, tela, id] = (location.hash || '').match(/^#\/([\w-]+)(?:\/([\w-]+))?/) || [];
  const nome = n => { document.title = `${n} · Centipede.chain`; };
  document.title = t('titulo');
  const sairPara = destino => { montarTopo(); location.hash = destino; };
  if (tela === 'licao' && C.licoes[id]) {
    if (!liberada(id)) { aindaFechada(); location.replace('#/'); return; }
    const def = C.licoes[id], m = mundoDe(id), prox = C.ordem[C.ordem.indexOf(id) + 1];
    nome(tx(def.titulo));
    encerrarTela = abrirLicao(def, raiz, { C, mundo: tx(m.lugar), cena: cena(m), aoSair: () => { mostrarMundo = m.numero; sairPara('#/'); }, proxima: prox ? () => sairPara(`#/licao/${prox}`) : null });
  } else if (tela === 'revisao') { nome(L('Revisão', 'Review')); encerrarTela = telaRevisao(C, raiz, { aoSair: () => sairPara('#/') }); }
  else if (tela === 'diagnostico') { nome(L('Já sei um pouco', 'I know a bit')); encerrarTela = telaDiagnostico(id); }
  else if (tela === 'caderno') { nome(L('Caderno de conceitos', 'Concept notebook')); telaCaderno(); }
  else if (tela === 'colecao') { nome(L('Coleção', 'Collection')); telaColecao(); }
  else if (tela === 'certificado') { nome(L('Certificado', 'Certificate')); telaCertificado(C, raiz); }
  else telaInicio();
  raiz.querySelector('h1')?.focus({ preventScroll: true });
  scrollTo(0, 0);
  // voltou de uma lição: a parede abre no lugar em que a pessoa está
  if (!tela && mostrarMundo) { raiz.querySelector('.mundo.aqui .mundo-fiada')?.scrollIntoView({ block: 'center' }); mostrarMundo = null; }
}
let mostrarMundo = null;

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  medirPeca();
  addEventListener('resize', medirPeca);
  montarTopo();
  try { C = await carregarConteudo(); }
  catch { limpar(raiz).append(h('div', { class: 'envelope vazio' }, h('p', {}, t('erroCarregar')), h('button', { class: 'btn primario', type: 'button', onclick: () => location.reload() }, L('Tentar de novo', 'Try again')))); return; }
  addEventListener('hashchange', rota);
  rota();
  medirPeca(); // a barra de rolagem pode ter aparecido
  iniciarMetricas();
  const aoMudarConta = () => {
    montarTopo();
    const tela = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
    if (!['licao', 'revisao', 'diagnostico'].includes(tela)) rota();
  };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();
