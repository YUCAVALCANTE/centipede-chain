// Centipede.chain: as 12 bancadas. Cada uma devolve { el, pronta() }:
// - pronta(): a meta da bancada foi cumprida;
// - ctx.aoMeta() é chamado quando a meta é cumprida pela primeira vez; ctx.aoErro(detalhe) a cada tentativa errada.
// Tudo funciona com teclado e leitor de tela: cada animação tem um texto equivalente e cor nunca é o único sinal.
import { t, tx, L } from './i18n.js';
import { h, s, anunciar, limpar, rico } from './ui.js';
import { som } from './audio.js';
import { azulejo, pintar } from './azulejo.js';
import { digital, textoBloco } from './logica.js';

let serial = 0;
const espera = ms => new Promise(r => setTimeout(r, document.documentElement.classList.contains('sem-movimento') ? 0 : ms));
const botao = (texto, fn, classe = 'alt', attrs = {}) => h('button', { class: `btn ${classe}`, type: 'button', onclick: fn, ...attrs }, texto);
const arte = (nome, classe = '') => h('img', { src: `img/arte/${nome}.webp`, alt: '', class: classe });
const code = v => h('code', { class: 'digital' }, v);

// Área de retorno comum: dizer(texto, tom) troca a mensagem, que é lida em voz alta por ser aria-live
function retornoArea() {
  const el = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
  return { el, dizer: (txt, tom = '') => limpar(el).append(rico(txt, 'p', { class: tom })) };
}
// Lista de metas que vão sendo marcadas; chama ctx.aoMeta quando todas estão feitas
function metas(lista, ctx) {
  const feitas = new Set();
  const itens = lista.map(([id, texto], k) => { const li = h('li', {}, h('span', { class: 'meta-peca', 'aria-hidden': 'true' }, h('span', {}, k + 1)), h('span', {}, rico(texto, 'span')), h('span', { class: 'visualmente-oculto' }, L(' (a fazer)', ' (to do)'))); li.dataset.id = id; return li; });
  return {
    el: h('div', { class: 'encomenda' }, h('p', { class: 'encomenda-t' }, L('Encomenda', 'The order')), h('ol', { class: 'metas', 'aria-label': L('O que fazer', 'What to do') }, itens)),
    tem: id => feitas.has(id), pronta: () => feitas.size === lista.length,
    marcar(id) {
      if (feitas.has(id)) return false;
      const li = itens.find(x => x.dataset.id === id);
      if (!li) return false;
      feitas.add(id); li.classList.add('feita'); li.lastChild.textContent = L(' (feito)', ' (done)');
      som('assentar');
      if (feitas.size === lista.length) setTimeout(() => ctx.aoMeta(), 60);
      return true;
    },
  };
}

// =====================================================================
// 1. Classificar: cada item recebe uma categoria (botões de opção nativos)
// =====================================================================
function classificar(def, ctx) {
  const id = `cl${++serial}`;
  let feita = false;
  const linhas = def.itens.map((it, i) => {
    const nome = `${id}-${i}`;
    const fb = h('p', { class: 'cl-fb', 'aria-live': 'polite' });
    const fs = h('fieldset', { class: 'cl-item' },
      h('legend', {}, rico(it.texto, 'span')),
      h('div', { class: 'cl-opcoes' }, def.categorias.map(c => h('label', { class: 'cl-op' },
        h('input', { type: 'radio', name: nome, value: c.id, onchange: () => som('clique') }), h('span', {}, tx(c.texto))))),
      fb);
    return { it, fs, fb, nome };
  });
  const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
  const conferir = h('button', { class: 'btn alt', type: 'button', onclick: () => {
    let certas = 0, vazias = 0;
    linhas.forEach(({ it, fs, fb, nome }) => {
      const v = fs.querySelector(`input[name="${nome}"]:checked`)?.value;
      fs.classList.remove('certo', 'errado');
      fb.textContent = '';
      if (!v) { vazias++; return; }
      if (v === it.certa) { certas++; fs.classList.add('certo'); }
      else { fs.classList.add('errado'); fb.textContent = tx(it.fb) || L('Leia de novo com calma.', 'Read it again slowly.'); }
    });
    const total = linhas.length;
    if (certas === total) {
      limpar(ret).append(h('p', { class: 'ok' }, L(`Todas as ${total} certas.`, `All ${total} correct.`)));
      if (!feita) { feita = true; ctx.aoMeta(); }
    } else {
      som('erro');
      const msg = vazias ? L(`${certas} de ${total} certas; faltam ${vazias} sem resposta.`, `${certas} of ${total} correct; ${vazias} still unanswered.`)
        : L(`${certas} de ${total} certas. As marcadas têm uma explicação embaixo.`, `${certas} of ${total} correct. The marked ones have an explanation underneath.`);
      limpar(ret).append(h('p', {}, msg));
      ctx.aoErro?.(`classificar:${certas}/${total}`);
    }
  } }, t('conferir'));
  return { el: h('div', { class: 'bancada-classificar' }, ...linhas.map(l => l.fs), h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 2. Ordenar: pôr os cartões na ordem certa, com os botões ↑ ↓ ou arrastando. Conferir marca cada cartão.
//    def.cartoes vem na ordem CERTA; def.embaralho é a ordem em que aparecem (índices).
// =====================================================================
function ordenar(def, ctx) {
  let ordem = [...(def.embaralho || def.cartoes.map((_, i) => i).reverse())];
  let feita = false;
  const lista = h('ol', { class: 'cartoes' });
  const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });

  function desenhar(focoIdx = null, focoDir = null) {
    limpar(lista).append(ordem.map((k, pos) => {
      const c = def.cartoes[k];
      const cima = h('button', { class: 'mover', type: 'button', 'aria-label': L(`Subir: ${tx(c.texto)}`, `Move up: ${tx(c.texto)}`), disabled: pos === 0 || feita ? true : null, onclick: () => trocar(pos, pos - 1, 'cima') }, '↑');
      const baixo = h('button', { class: 'mover', type: 'button', 'aria-label': L(`Descer: ${tx(c.texto)}`, `Move down: ${tx(c.texto)}`), disabled: pos === ordem.length - 1 || feita ? true : null, onclick: () => trocar(pos, pos + 1, 'baixo') }, '↓');
      const li = h('li', { class: 'cartao-inst', 'data-pos': pos, draggable: feita ? null : 'true' },
        h('span', { class: 'cartao-n', 'aria-hidden': 'true' }, pos + 1),
        h('span', { class: 'cartao-txt' }, rico(c.texto, 'span')),
        h('span', { class: 'cartao-mover' }, cima, baixo));
      arrastavel(li, pos);
      return li;
    }));
    if (focoIdx != null) lista.children[focoIdx]?.querySelector(focoDir === 'cima' ? '.mover' : '.mover:last-child')?.focus();
  }
  function trocar(a, b, dir) {
    if (b < 0 || b >= ordem.length) return;
    [ordem[a], ordem[b]] = [ordem[b], ordem[a]];
    som('assentar');
    lista.querySelectorAll('.cartao-inst').forEach(x => x.classList.remove('certo', 'errado'));
    desenhar(b, dir === 'cima' && b === 0 ? 'baixo' : dir === 'baixo' && b === ordem.length - 1 ? 'cima' : dir);
    anunciar(L(`${tx(def.cartoes[ordem[b]].texto)}: agora na posição ${b + 1}.`, `${tx(def.cartoes[ordem[b]].texto)}: now in position ${b + 1}.`));
  }
  // arrastar (ponteiro): soltar sobre outro cartão troca de lugar
  let origem = null;
  function arrastavel(li, pos) {
    li.addEventListener('dragstart', e => { origem = pos; li.classList.add('arrastando'); e.dataTransfer?.setData('text/plain', String(pos)); });
    li.addEventListener('dragend', () => li.classList.remove('arrastando'));
    li.addEventListener('dragover', e => { e.preventDefault(); li.classList.add('alvo-drop'); });
    li.addEventListener('dragleave', () => li.classList.remove('alvo-drop'));
    li.addEventListener('drop', e => {
      e.preventDefault(); li.classList.remove('alvo-drop');
      if (origem == null || origem === pos) return;
      const [x] = ordem.splice(origem, 1);
      ordem.splice(pos, 0, x);
      origem = null; som('assentar'); desenhar();
    });
  }
  const conferir = h('button', { class: 'btn alt', type: 'button', onclick: () => {
    const els = [...lista.children];
    let primeiroErro = -1;
    ordem.forEach((k, pos) => {
      const ok = def.cartoes[pos] && tx(def.cartoes[k].texto) === tx(def.cartoes[pos].texto); // cartões iguais podem trocar entre si
      els[pos].classList.toggle('certo', ok); els[pos].classList.toggle('errado', !ok);
      if (!ok && primeiroErro < 0) primeiroErro = pos;
    });
    if (primeiroErro < 0) {
      limpar(ret).append(h('p', { class: 'ok' }, L('A sequência funciona do começo ao fim.', 'The sequence works from start to finish.')));
      if (!feita) { feita = true; desenhar(); executar(); }
    } else {
      som('erro');
      const k = ordem[primeiroErro];
      const certos = ordem.filter((x, p) => tx(def.cartoes[x].texto) === tx(def.cartoes[p].texto)).length;
      limpar(ret).append(h('p', {}, L(`${certos} de ${ordem.length} no lugar certo. O cartão ${primeiroErro + 1} ainda não:`, `${certos} of ${ordem.length} in the right place. Card ${primeiroErro + 1} is not yet:`)),
        def.cartoes[k].fb ? rico(def.cartoes[k].fb, 'p', { class: 'small' }) : null);
      ctx.aoErro?.(`ordenar:${certos}/${ordem.length}`);
    }
  } }, L('Conferir a ordem', 'Check the order'));
  // depois de acertar, "executa" a sequência: cada cartão acende por vez
  async function executar() {
    conferir.hidden = true;
    const els = [...lista.children];
    for (const el of els) { el.classList.add('rodando'); som('passo'); await espera(260); el.classList.remove('rodando'); el.classList.add('feito'); }
    ctx.aoMeta();
  }
  desenhar();
  return { el: h('div', { class: 'bancada-ordenar' },
    h('p', { class: 'dica-teclado small' }, L('Use ↑ e ↓ em cada cartão, ou arraste. Depois confira.', 'Use ↑ and ↓ on each card, or drag. Then check.')),
    lista, h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 3. Impressão: o laboratório da impressão digital (hash).
//    mudar: escreve e vê a peça mudar; achar: descobre qual documento bate; tentar: acha um segredo curto por tentativa.
// =====================================================================
function impressao(def, ctx) {
  if (def.modo === 'achar') return impressaoAchar(def, ctx);
  if (def.modo === 'tentar') return impressaoTentar(def, ctx);
  const original = tx(def.texto), id = `im${++serial}`;
  const alvo = digital(original);
  const M = metas([['muda', { pt: 'Mude **um só sinal** do texto', en: 'Change **just one character** of the text' }],
    ['longo', { pt: 'Escreva um texto com mais de 80 sinais', en: 'Write a text longer than 80 characters' }],
    ['volta', { pt: 'Volte ao texto original, igualzinho', en: 'Go back to the original text, exactly' }]], ctx);
  const campo = h('textarea', { id, rows: 3, spellcheck: 'false', autocomplete: 'off', maxlength: 400 });
  campo.value = original;
  const peca = azulejo(alvo, { classe: 'grande' }), rot = code(alvo);
  const area = retornoArea();
  const umSinal = (a, b) => { // distância de edição igual a 1
    if (Math.abs(a.length - b.length) > 1 || a === b) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
    return x - i < 1 && y - i < 1;
  };
  function atualizar() {
    const v = campo.value, d = digital(v);
    pintar(peca, d); rot.textContent = d;
    if (v === original) { area.dizer(L('Mesmo texto, mesma impressão. Sempre.', 'Same text, same fingerprint. Always.')); if (M.tem('muda')) M.marcar('volta'); }
    else {
      area.dizer(umSinal(original, v) ? L(`Um sinal de diferença e a impressão foi de ${alvo} para ${d}.`, `One character apart and the fingerprint went from ${alvo} to ${d}.`) : L(`${v.length} sinais no texto; a impressão continua com quatro.`, `${v.length} characters in the text; the fingerprint still has four.`));
      if (umSinal(original, v)) M.marcar('muda');
      if (v.length > 80) M.marcar('longo');
    }
  }
  campo.addEventListener('input', atualizar);
  atualizar();
  return { el: h('div', { class: 'b-impressao' }, M.el,
    h('div', { class: 'prensa' },
      h('div', { class: 'prensa-texto' }, h('label', { for: id }, L('Texto', 'Text')), campo,
        h('div', { class: 'acoes esq' }, botao(L('Voltar ao original', 'Back to the original'), () => { campo.value = original; atualizar(); campo.focus(); }, 'alt mini'))),
      h('div', { class: 'prensa-pecas' },
        h('figure', {}, azulejo(alvo, { classe: 'grande' }), h('figcaption', {}, L('Original', 'Original'), ' ', code(alvo))),
        h('figure', {}, peca, h('figcaption', {}, L('Agora', 'Now'), ' ', rot)))), area.el), pronta: M.pronta };
}
function impressaoAchar(def, ctx) {
  const publicada = digital(tx(def.original)), area = retornoArea();
  let feita = false;
  const vistos = new Set();
  const docs = def.docs.map((d, i) => {
    const lugar = h('div', { class: 'doc-peca' });
    const queimar = botao(L('Tirar a impressão', 'Take the fingerprint'), () => {
      const v = digital(tx(d)); vistos.add(i); queimar.hidden = true; som('carimbo');
      limpar(lugar).append(azulejo(v), code(v));
      area.dizer(L(`Documento ${i + 1}: ${v}. Publicada: ${publicada}.`, `Document ${i + 1}: ${v}. Published: ${publicada}.`));
      escolher.disabled = false; escolher.focus();
    }, 'alt mini');
    const escolher = botao(L('É este', 'This one'), () => {
      if (feita) return;
      if (i !== def.alvo) { som('erro'); area.dizer(def.diferente ? L('A impressão deste bate com a publicada: ele está intacto.', 'This one matches the published fingerprint: it is intact.') : L('A impressão deste não bate com a publicada.', 'This one does not match the published fingerprint.')); ctx.aoErro?.(`achar:${i}`); return; }
      feita = true; li.classList.add('certo'); escolher.disabled = true;
      area.dizer(def.diferente ? L('Achou: a impressão dele não bate com a publicada.', 'Found it: its fingerprint does not match the published one.') : L('Achou: a impressão bate com a publicada.', 'Found it: the fingerprint matches the published one.'), 'ok'); ctx.aoMeta();
    }, 'primario mini', { disabled: true });
    const li = h('li', { class: 'doc' }, h('p', { class: 'doc-n' }, L(`Documento ${i + 1}`, `Document ${i + 1}`)), rico(d, 'p', { class: 'doc-txt' }), lugar, h('div', { class: 'acoes esq' }, queimar, escolher));
    return li;
  });
  return { el: h('div', { class: 'b-achar' }, h('div', { class: 'publicada' }, azulejo(publicada), h('p', {}, L('Impressão publicada', 'Published fingerprint'), h('br'), code(publicada))), h('ol', { class: 'docs' }, docs), area.el), pronta: () => feita };
}
function impressaoTentar(def, ctx) {
  // um segredo de poucos algarismos: não dá para "abrir" a impressão, mas dá para tentar todos os textos possíveis
  const alvo = digital(def.segredo), casas = def.segredo.length, total = 10 ** casas, area = retornoArea();
  let k = 0, feita = false;
  const visor = h('p', { class: 'visor' }, '…'), peca = azulejo('0000', { classe: 'grande' }), rot = code('----');
  const passo = n => { for (let i = 0; i < n && !feita && k < total; i++) { const v = String(k++).padStart(casas, '0'), d = digital(v); visor.textContent = v; rot.textContent = d; if (d === alvo) feita = true; pintar(peca, d); } som('tique'); fim(); };
  const b1 = botao(L('Tentar o próximo', 'Try the next one'), () => passo(1), 'alt'), b2 = botao(L('Tentar 25 seguidos', 'Try 25 in a row'), () => passo(25), 'alt');
  function fim() {
    if (!feita) { area.dizer(L(`${k} de ${total} tentados. Nenhum bateu ainda.`, `${k} of ${total} tried. No match yet.`)); return; }
    b1.disabled = b2.disabled = true;
    area.dizer(L(`Bateu na tentativa ${k}: o segredo era ${def.segredo}. Ninguém abriu a impressão; o segredo é que era curto demais.`, `Match on attempt ${k}: the secret was ${def.segredo}. Nobody opened the fingerprint; the secret was just too short.`), 'ok');
    ctx.aoMeta();
  }
  return { el: h('div', { class: 'b-tentar' }, h('div', { class: 'prensa-pecas' },
    h('figure', {}, azulejo(alvo, { classe: 'grande' }), h('figcaption', {}, L('Impressão do segredo', 'Fingerprint of the secret'), ' ', code(alvo))),
    h('figure', {}, peca, h('figcaption', {}, L('Tentativa', 'Attempt'), ' ', visor, rot))), h('div', { class: 'acoes esq' }, b1, b2), area.el), pronta: () => feita };
}

// =====================================================================
// 4. Corrente: blocos que guardam a impressão do anterior.
//    montar | adulterar | conferir | refazer
// =====================================================================
function encadear(textos) { // devolve os blocos com número, texto, anterior e impressão
  let ant = '0000';
  return textos.map((x, i) => { const b = { n: i + 1, texto: x, ant, imp: digital(textoBloco(i + 1, x, ant)) }; ant = b.imp; return b; });
}
function blocoEl(b, ...extra) {
  return h('li', { class: 'bloco', 'data-n': b.n },
    h('p', { class: 'bloco-n' }, L(`Bloco ${b.n}`, `Block ${b.n}`)),
    h('p', { class: 'bloco-ant' }, h('span', {}, L('Anterior', 'Previous')), ' ', code(b.ant)),
    h('p', { class: 'bloco-txt' }, b.texto),
    h('div', { class: 'bloco-imp' }, azulejo(b.imp), h('p', {}, h('span', {}, L('Impressão', 'Fingerprint')), ' ', code(b.imp))), ...extra);
}
function corrente(def, ctx) {
  const textos = def.blocos.map(tx), certos = encadear(textos), area = retornoArea();
  let feita = false;
  const cumprir = (msg) => { if (feita) return; feita = true; area.dizer(msg, 'ok'); ctx.aoMeta(); };

  if (def.modo === 'montar') {
    const fila = h('ol', { class: 'blocos' }), soltos = h('ul', { class: 'blocos soltos' });
    let k = 0;
    def.embaralho.forEach(i => {
      const b = certos[i];
      const el = blocoEl({ ...b, n: '?' });
      el.querySelector('.bloco-n').textContent = L('Bloco solto', 'Loose block');
      el.append(h('div', { class: 'acoes' }, botao(L('Encaixar', 'Fit it'), () => {
        const fim = k ? certos[k - 1].imp : '0000';
        if (b.ant !== fim) { som('erro'); el.classList.add('treme'); setTimeout(() => el.classList.remove('treme'), 400); area.dizer(L(`Este guarda a impressão ${b.ant}, e a corrente termina em ${fim}. Não encaixa.`, `This one holds the fingerprint ${b.ant}, and the chain ends in ${fim}. It doesn't fit.`)); ctx.aoErro?.(`montar:${k}`); return; }
        k++; som('assentar'); el.remove(); fila.append(blocoEl(b));
        if (k === certos.length) cumprir(L('Cada bloco guarda a impressão do anterior: a ordem não depende de ninguém lembrar dela.', 'Each block holds the previous fingerprint: the order does not depend on anyone remembering it.'));
        else { area.dizer(L(`Encaixou. Agora a corrente termina em ${b.imp}.`, `It fits. The chain now ends in ${b.imp}.`)); soltos.querySelector('button')?.focus(); }
      }, 'primario mini')));
      soltos.append(el);
    });
    area.dizer(L('A corrente começa em 0000. Que bloco guarda essa impressão?', 'The chain starts at 0000. Which block holds that fingerprint?'));
    return { el: h('div', { class: 'b-corrente' }, fila, area.el, soltos), pronta: () => feita };
  }

  if (def.modo === 'conferir') {
    // um bloco teve o texto trocado depois de a impressão ter sido escrita
    const mostrados = certos.map((b, i) => i === def.adulterado ? { ...b, texto: tx(def.textoFalso) } : b);
    const els = mostrados.map((b, i) => {
      const res = h('p', { class: 'bloco-res', 'aria-live': 'polite' });
      const recalc = botao(L('Refazer a conta', 'Redo the sum'), () => {
        const v = digital(textoBloco(b.n, b.texto, b.ant)), bate = v === b.imp;
        som('carimbo'); recalc.hidden = true; marcar.disabled = false;
        el.classList.add(bate ? 'bate' : 'nao-bate');
        limpar(res).append(bate ? L('Deu ', 'Got ') : L('Deu ', 'Got '), code(v), bate ? L(': bate.', ': it matches.') : L(': não bate.', ': no match.'));
      }, 'alt mini');
      const marcar = botao(L('Foi este', 'This one'), () => {
        if (feita) return;
        if (i === def.adulterado) cumprir(L(`Bloco ${b.n}: o texto não combina com a impressão escrita nele. Alguém mexeu depois.`, `Block ${b.n}: the text doesn't go with the fingerprint written on it. Someone changed it afterwards.`));
        else { som('erro'); area.dizer(L('Neste a conta bate: o texto é o mesmo de quando a impressão foi tirada.', 'The sum matches here: the text is the same as when the fingerprint was taken.')); ctx.aoErro?.(`conferir:${i}`); }
      }, 'primario mini', { disabled: true });
      const el = blocoEl(b, res, h('div', { class: 'acoes' }, recalc, marcar));
      return el;
    });
    return { el: h('div', { class: 'b-corrente' }, h('ol', { class: 'blocos' }, els), area.el), pronta: () => feita };
  }

  // adulterar e refazer: a corrente fica viva, com um bloco editável
  const alvo = def.alvo ?? 1, atual = certos.map(b => ({ ...b }));
  const lista = h('ol', { class: 'blocos' });
  const refazer = def.modo === 'refazer';
  const M = metas(refazer
    ? [['troca', { pt: `Troque o texto do bloco ${alvo + 1}`, en: `Change the text in block ${alvo + 1}` }], ['tudo', { pt: 'Refaça as impressões até a corrente fechar de novo', en: 'Redo the fingerprints until the chain closes again' }], ['compara', { pt: 'Compare a sua corrente com a das outras casas', en: 'Compare your chain with the other houses\'' }]]
    : [['troca', { pt: `Troque o texto do bloco ${alvo + 1} e veja onde a corrente quebra`, en: `Change the text in block ${alvo + 1} and see where the chain breaks` }], ['volta', { pt: 'Devolva o texto original', en: 'Put the original text back' }]], ctx);
  const ok = i => atual[i].imp === digital(textoBloco(atual[i].n, atual[i].texto, atual[i].ant)) && atual[i].ant === (i ? atual[i - 1].imp : '0000');
  const intacta = () => atual.every((_, i) => ok(i));
  const comparar = botao(L('Comparar com as outras casas', 'Compare with the other houses'), () => {
    if (!intacta()) { area.dizer(L('Antes de comparar, feche a corrente: ainda há impressões que não batem.', 'Before comparing, close the chain: some fingerprints still don\'t match.')); return; }
    area.dizer(L(`A sua corrente termina em ${atual.at(-1).imp}. Nas outras casas ela termina em ${certos.at(-1).imp}. A sua fecha, mas é outra corrente.`, `Your chain ends in ${atual.at(-1).imp}. In the other houses it ends in ${certos.at(-1).imp}. Yours closes, but it is a different chain.`), 'ok');
    if (M.tem('troca')) M.marcar('compara');
  }, 'alt', { hidden: !refazer });
  const nomeR = `co${++serial}`;
  const escolha = h('fieldset', { class: 'troca-texto' }, h('legend', {}, h('span', { class: 'visualmente-oculto' }, L(`Bloco ${alvo + 1}: `, `Block ${alvo + 1}: `)), L('Troque a inscrição', 'Swap the inscription')), [textos[alvo], tx(def.textoFalso)].map((x, i) => h('label', { class: 'cl-op' }, h('input', { type: 'radio', name: nomeR, value: x, checked: i === 0, onchange: () => trocar(x) }), h('span', {}, x))));
  // o bloco mexido é a própria bancada: as duas inscrições são plaquinhas que se encaixam nele
  function desenhar() {
    const foco = document.activeElement?.name === nomeR ? document.activeElement : null;
    limpar(lista).append(atual.map((b, i) => {
      const certo = ok(i);
      const extra = [h('p', { class: 'bloco-res' }, certo ? L('Encaixado', 'Fits') : b.ant !== (i ? atual[i - 1].imp : '0000') ? L('Quebrou aqui: a impressão de trás é outra', 'Broken here: the previous fingerprint is different') : L('O texto não combina com a impressão', 'The text does not go with the fingerprint'))];
      if (refazer && !certo) extra.push(h('div', { class: 'acoes' }, botao(L('Refazer a impressão', 'Redo the fingerprint'), () => {
        b.ant = i ? atual[i - 1].imp : '0000'; b.imp = digital(textoBloco(b.n, b.texto, b.ant)); som('carimbo'); desenhar();
        const falta = atual.findIndex((_, k) => !ok(k));
        if (falta < 0) { area.dizer(L('A corrente fechou. Quem olhasse só o seu livro não notaria nada.', 'The chain is closed. Anyone looking only at your book would notice nothing.')); if (atual[alvo].texto !== textos[alvo]) M.marcar('tudo'); comparar.focus(); }
        else { area.dizer(L(`Agora quem não encaixa é o bloco ${falta + 1}.`, `Now block ${falta + 1} is the one that doesn't fit.`)); lista.children[falta].querySelector('button')?.focus(); }
      }, 'primario mini', { 'aria-label': L(`Refazer a impressão do bloco ${b.n}`, `Redo the fingerprint of block ${b.n}`) })));
      const el = blocoEl(b, ...extra);
      el.classList.add(certo ? 'bate' : 'nao-bate');
      if (i === alvo) { el.classList.add('na-mesa'); el.querySelector('.bloco-txt').replaceWith(escolha); }
      return el;
    }));
    foco?.focus();
  }
  function trocar(v) {
    atual[alvo].texto = v;
    // sem refazer, o dono do livro troca o texto e a impressão do bloco; os blocos seguintes continuam apontando para a antiga
    if (!refazer) atual[alvo].imp = digital(textoBloco(atual[alvo].n, v, atual[alvo].ant));
    else if (v === textos[alvo]) certos.forEach((b, i) => { atual[i] = { ...b }; });
    som(v === textos[alvo] ? 'assentar' : 'erro');
    desenhar();
    if (v !== textos[alvo]) { area.dizer(refazer ? L(`O bloco ${alvo + 1} não combina mais com a impressão escrita nele.`, `Block ${alvo + 1} no longer goes with the fingerprint written on it.`) : L(`O bloco ${alvo + 1} ganhou outra impressão, e o bloco ${alvo + 2} ainda guarda a antiga. A corrente quebrou ali.`, `Block ${alvo + 1} now has a different fingerprint, and block ${alvo + 2} still holds the old one. The chain broke right there.`)); M.marcar('troca'); }
    else { area.dizer(L('Texto original de volta: tudo encaixa.', 'Original text back in place: everything fits.')); if (M.tem('troca')) M.marcar('volta'); }
  }
  desenhar();
  return { el: h('div', { class: 'b-corrente viva' }, M.el, area.el, lista, h('div', { class: 'acoes esq' }, comparar)), pronta: M.pronta };
}

// =====================================================================
// 5. Casas: as cópias do livro pela vila. divergente | propagar | quedas
// =====================================================================
// três casas diferentes se revezam na rua; acesa = tem a notícia (janelas claras, porta aberta); tábuas = fora do ar
const casaPintada = (i, acesa) => h('span', { class: 'casinha-casa' }, arte(`casa-${[1, 3, 2][i % 3]}${acesa ? '-acesa' : ''}`), arte('tabuas', 'casinha-tabuas'));
const casinha = (i, attrs = {}, ...extra) => h('button', { class: 'casinha', type: 'button', ...attrs }, casaPintada(i, false), h('span', { class: 'casinha-rot' }, nomeCasa(i)), ...extra);
const acender = (b, i, acesa) => { const im = b.querySelector('img'), src = `img/arte/casa-${[1, 3, 2][i % 3]}${acesa ? '-acesa' : ''}.webp`; if (im.getAttribute('src') !== src) im.src = src; };
const nomeCasa = i => L(`Casa ${i + 1}`, `House ${i + 1}`);
function casas(def, ctx) {
  const area = retornoArea();
  let feita = false;
  if (def.modo === 'divergente') {
    const livros = Array.from({ length: def.casas }, (_, i) => def.linhas.map((l, j) => (i === def.diferente.casa && j === def.diferente.linha ? tx(def.diferente.texto) : tx(l))));
    const imp = l => encadear(l).at(-1).imp;
    const folha = h('div', { class: 'livro-aberto', 'aria-live': 'polite' }, h('p', { class: 'small' }, L('Toque numa casa para abrir o livro dela.', 'Tap a house to open its book.')));
    const vistos = new Set();
    const bs = livros.map((l, i) => casinha(i, { 'aria-pressed': 'false', onclick: () => {
      vistos.add(i); som('virar');
      bs.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === i)); acender(b, k, k === i); });
      bs[i].querySelector('.casinha-imp').textContent = imp(l);
      limpar(folha).append(h('p', { class: 'livro-dono' }, L(`Livro da casa ${i + 1}`, `Book of house ${i + 1}`)), h('ol', {}, l.map(x => h('li', {}, x))), h('p', {}, L('Impressão da última linha: ', 'Fingerprint of the last line: '), code(imp(l))),
        botao(L('A cópia diferente é esta', 'This is the odd copy'), () => {
          if (feita) return;
          if (i !== def.diferente.casa) { som('erro'); area.dizer(L('Este livro é igual ao da maioria. Compare as impressões do fim: qual é a única diferente?', 'This book is the same as most. Compare the final fingerprints: which one is different?')); ctx.aoErro?.(`divergente:${i}`); return; }
          feita = true; bs[i].classList.add('nao-bate');
          area.dizer(L(`Casa ${i + 1}: a linha ${def.diferente.linha + 1} é outra. Bastou comparar um sinal curto, sem reler os livros inteiros.`, `House ${i + 1}: line ${def.diferente.linha + 1} is different. Comparing a short mark was enough, with no need to reread the whole books.`), 'ok'); ctx.aoMeta();
        }, 'primario mini'));
    } }, h('code', { class: 'casinha-imp' }, '····')));
    return { el: h('div', { class: 'b-casas' }, h('div', { class: 'rua', role: 'group', 'aria-label': L('Casas da rua', 'Houses on the street') }, bs), folha, area.el), pronta: () => feita };
  }

  if (def.modo === 'quedas') {
    const M = metas([['um', { pt: 'Livro só na Casa 1: derrube **uma** casa que apague o livro', en: 'Book only in House 1: knock out **one** house that erases the book' }],
      ['varias', { pt: `Livro em todas: derrube **${def.casas - 1}** casas e confira se ele ainda existe`, en: `Book in every house: knock out **${def.casas - 1}** houses and check whether it still exists` }]], ctx);
    let todas = false, fora = new Set();
    const rua = h('div', { class: 'rua', role: 'group', 'aria-label': L('Casas da rua', 'Houses on the street') });
    const bs = Array.from({ length: def.casas }, (_, i) => casinha(i, { 'aria-pressed': 'true', onclick: () => {
      if (fora.has(i)) fora.delete(i); else fora.add(i);
      som(fora.has(i) ? 'erro' : 'assentar'); pintarRua();
    } }, h('span', { class: 'casinha-est' })));
    rua.append(...bs);
    function pintarRua() {
      const copias = bs.filter((_, i) => (todas || i === 0) && !fora.has(i)).length;
      bs.forEach((b, i) => { const caiu = fora.has(i), tem = todas || i === 0; b.classList.toggle('caiu', caiu); acender(b, i, tem && !caiu); b.setAttribute('aria-pressed', String(!caiu)); b.querySelector('.casinha-est').textContent = caiu ? L('fora do ar', 'offline') : tem ? L('tem o livro', 'has the book') : L('sem cópia', 'no copy'); });
      if (!copias) { area.dizer(L('Nenhuma cópia de pé: o livro se perdeu.', 'No copy standing: the book is lost.')); if (!todas && fora.size === 1) M.marcar('um'); }
      else { area.dizer(L(`${copias} ${copias === 1 ? 'cópia de pé' : 'cópias de pé'}: o livro ainda pode ser lido.`, `${copias} ${copias === 1 ? 'copy' : 'copies'} standing: the book can still be read.`)); if (todas && fora.size === def.casas - 1) M.marcar('varias'); }
    }
    const nome = `qd${++serial}`;
    const modo = h('fieldset', { class: 'escolha-linha' }, h('legend', {}, L('Onde fica o livro', 'Where the book is kept')),
      [[false, L('Só na Casa 1', 'Only in House 1')], [true, L('Em todas as casas', 'In every house')]].map(([v, r]) => h('label', { class: 'cl-op' }, h('input', { type: 'radio', name: nome, checked: v === todas, onchange: () => { todas = v; fora = new Set(); som('clique'); pintarRua(); } }), h('span', {}, r))));
    pintarRua();
    return { el: h('div', { class: 'b-casas' }, M.el, modo, rua, area.el), pronta: M.pronta };
  }

  // propagar: cada toque faz uma casa contar a novidade às vizinhas; a meta é avisar todas com poucos recados
  let sabe = new Set([def.inicio]), falou = [];
  const viz = i => def.ligacoes.filter(l => l.includes(i)).map(([a, b]) => (a === i ? b : a));
  // em tela estreita o mapa fica em pé (duas colunas), para sobrar rua entre as casas
  const estreita = matchMedia('(max-width: 759px)').matches;
  const nos = estreita ? def.nos.map(([x, y]) => [y / .6, x * .6]) : def.nos;
  const mapa = s('svg', { viewBox: '0 0 100 60', class: 'rede-fios', 'aria-hidden': 'true', preserveAspectRatio: 'none' }, ['beira', 'leito', 'passo'].map(camada => s('g', { class: `rua-${camada}` }, def.ligacoes.map(([a, b], k) => {
    // cada ligação é um caminho de terra que sai da porta de uma casa e entra na da outra, com uma curva leve
    const [xa, ya] = nos[a], [xb, yb] = nos[b], c = k % 2 ? 1 : -1, pe = estreita ? 3 : 5;
    return s('path', { d: `M${xa} ${ya + pe}Q${(xa + xb) / 2 + (yb - ya) * .1 * c} ${(ya + yb) / 2 + pe + (xb - xa) * .06 * c} ${xb} ${yb + pe}`, 'vector-effect': 'non-scaling-stroke' });
  }))));
  const bs = nos.map(([x, y], i) => { const b = casinha(i, { onclick: () => contar(i), style: `left:${x}%;top:${y / 60 * 100}%` }); return b; });
  function contar(i) {
    if (feita) return;
    if (!sabe.has(i)) { som('erro'); area.dizer(L(`A casa ${i + 1} ainda não sabe da novidade; não tem o que contar.`, `House ${i + 1} hasn't heard the news yet; it has nothing to tell.`)); return; }
    const novas = viz(i).filter(v => !sabe.has(v));
    if (!novas.length) { area.dizer(L(`As vizinhas da casa ${i + 1} já sabem. Recado repetido.`, `House ${i + 1}'s neighbours already know. That would be a repeat.`)); return; }
    novas.forEach(v => sabe.add(v)); falou.push(i); som('passo'); pintarRede();
    const falta = def.nos.length - sabe.size;
    if (!falta && falou.length <= def.limite) { feita = true; area.dizer(L(`Todas sabem, com ${falou.length} recados. Ninguém precisou de um chefe que falasse com todo mundo.`, `Everyone knows, with ${falou.length} messages. Nobody needed a boss who talks to everybody.`), 'ok'); ctx.aoMeta(); }
    else if (falou.length >= def.limite) { som('erro'); area.dizer(L(`Acabaram os ${def.limite} recados e ${falta} ${falta === 1 ? 'casa não sabe' : 'casas não sabem'}. Recomece e escolha quem tem mais vizinhas por avisar.`, `The ${def.limite} messages are used up and ${falta} ${falta === 1 ? 'house does' : 'houses do'} not know. Start again and choose those with more neighbours left to tell.`)); ctx.aoErro?.(`propagar:${falta}`); }
    else area.dizer(L(`Recado ${falou.length} de ${def.limite}. Faltam ${falta} casas.`, `Message ${falou.length} of ${def.limite}. ${falta} houses to go.`));
  }
  function pintarRede() {
    bs.forEach((b, i) => { b.classList.toggle('sabe', sabe.has(i)); acender(b, i, sabe.has(i)); b.classList.toggle('falou', falou.includes(i)); b.setAttribute('aria-label', `${nomeCasa(i)}: ${sabe.has(i) ? L('já sabe', 'knows') : L('não sabe', 'does not know')}. ${L('Vizinhas', 'Neighbours')}: ${viz(i).map(v => v + 1).join(', ')}`); });
    [...mapa.children].forEach(g => [...g.children].forEach((l, k) => l.setAttribute('class', def.ligacoes[k].every(v => sabe.has(v)) ? 'on' : '')));
  }
  pintarRede();
  area.dizer(L(`A casa ${def.inicio + 1} tem a novidade. Toque numa casa que já sabe para ela contar às vizinhas: ${def.limite} recados no máximo.`, `House ${def.inicio + 1} has the news. Tap a house that knows so it tells its neighbours: ${def.limite} messages at most.`));
  return { el: h('div', { class: 'b-casas' }, h('div', { class: `rede ${estreita ? 'em-pe' : ''}` }, mapa, bs), h('div', { class: 'acoes esq' }, botao(L('Recomeçar', 'Start again'), () => { if (feita) return; sabe = new Set([def.inicio]); falou = []; pintarRede(); area.dizer(L('De volta ao começo.', 'Back to the start.')); }, 'alt mini')), area.el), pronta: () => feita };
}

// =====================================================================
// 6. Consenso: contar votos com uma regra combinada (votos) e achar quantas casas falhas a regra aguenta (falhas)
// =====================================================================
function consenso(def, ctx) {
  const area = retornoArea();
  if (def.modo === 'falhas') {
    const n = def.casas, q = def.quorum;
    let falhas = new Set(), feita = false;
    const testados = new Set();
    const placar = h('p', { class: 'placar-votos', 'aria-live': 'polite' });
    const bs = Array.from({ length: n }, (_, i) => casinha(i, { 'aria-pressed': 'false', onclick: () => { if (feita) return; if (falhas.has(i)) falhas.delete(i); else falhas.add(i); som('mover'); pintarV(); } }, h('span', { class: 'casinha-est' })));
    function pintarV() {
      bs.forEach((b, i) => { const f = falhas.has(i); b.classList.toggle('caiu', f); acender(b, i, !f); b.setAttribute('aria-pressed', String(f)); b.querySelector('.casinha-est').textContent = f ? L('falha', 'faulty') : L('honesta', 'honest'); });
      const h_ = n - falhas.size; testados.add(falhas.size);
      placar.textContent = L(`${h_} honestas, ${falhas.size} com falha. A regra pede ${q} votos iguais: ${h_ >= q ? 'a praça decide.' : 'a praça trava.'}`, `${h_} honest, ${falhas.size} faulty. The rule needs ${q} equal votes: ${h_ >= q ? 'the square decides.' : 'the square is stuck.'}`);
    }
    const conf = botao(L('Este é o máximo de falhas', 'This is the most it can take'), () => {
      if (feita) return;
      if (falhas.size === n - q) { feita = true; area.dizer(L(`Isso: com ${n} casas e ${q} votos exigidos, a praça aguenta até ${n - q} casas com falha.`, `Right: with ${n} houses and ${q} votes required, the square can take up to ${n - q} faulty houses.`), 'ok'); ctx.aoMeta(); }
      else { som('erro'); area.dizer(falhas.size < n - q ? L('Com esse número ela ainda decide. Dá para aguentar mais uma?', 'It still decides with that many. Can it take one more?') : L('Assim a praça trava: faltam votos. Diminua.', 'The square gets stuck: not enough votes. Use fewer.')); ctx.aoErro?.(`falhas:${falhas.size}`); }
    }, 'alt');
    pintarV();
    return { el: h('div', { class: 'b-casas' }, h('p', { class: 'small' }, L('Toque nas casas para deixá-las com falha (fora do ar ou mentindo).', 'Tap houses to make them faulty (offline or lying).')), h('div', { class: 'rua', role: 'group', 'aria-label': L('Casas da praça', 'Houses in the square') }, bs), placar, h('div', { class: 'acoes esq' }, conf), area.el), pronta: () => feita };
  }
  // votos: em cada rodada, dizer qual versão vale (ou que ninguém decidiu)
  let r = 0, feita = false;
  const palco = h('div', { class: 'rodada' });
  const resposta = d => { const c = {}; d.votos.forEach(v => { if (v) c[v] = (c[v] || 0) + 1; }); return Object.keys(c).find(k => c[k] >= def.quorum) || 'nada'; };
  function rodada() {
    const d = def.rodadas[r], certa = resposta(d);
    const op = (v, rot) => botao(rot, () => {
      if (v !== certa) { som('erro'); area.dizer(certa === 'nada' ? L(`Conte de novo: nenhuma versão chegou a ${def.quorum} votos.`, `Count again: no version reached ${def.quorum} votes.`) : L(`Conte de novo: uma das versões chegou a ${def.quorum} votos.`, `Count again: one of the versions reached ${def.quorum} votes.`)); ctx.aoErro?.(`votos:${r}`); return; }
      som('assentar'); r++;
      if (r === def.rodadas.length) { feita = true; palco.querySelectorAll('button').forEach(b => { b.disabled = true; }); area.dizer(rico(d.fb).textContent, 'ok'); ctx.aoMeta(); }
      else { area.dizer(rico(d.fb).textContent, 'ok'); rodada(); palco.querySelector('button').focus(); }
    }, 'alt');
    limpar(palco).append(h('p', { class: 'rodada-n' }, L(`Rodada ${r + 1} de ${def.rodadas.length}`, `Round ${r + 1} of ${def.rodadas.length}`)), rico(d.texto),
      h('ul', { class: 'rua votos' }, d.votos.map((v, i) => h('li', { class: `casinha ${v ? '' : 'caiu'}` }, casaPintada(i, !!v), h('span', { class: 'casinha-rot' }, nomeCasa(i)), h('b', { class: `voto voto-${v || 'nada'}` }, v || L('silêncio', 'silent'))))),
      h('div', { class: 'acoes esq' }, op('A', L('Vale a versão A', 'Version A stands')), op('B', L('Vale a versão B', 'Version B stands')), op('nada', L('Ninguém decidiu', 'No decision'))));
  }
  rodada();
  return { el: h('div', { class: 'b-casas' }, h('p', { class: 'regra-praca' }, L(`Regra da praça: uma versão vale com ${def.quorum} votos ou mais, de ${def.rodadas[0].votos.length} casas.`, `Rule of the square: a version stands with ${def.quorum} votes or more, out of ${def.rodadas[0].votos.length} houses.`)), palco, area.el), pronta: () => feita };
}

// =====================================================================
// 7. Prova: o trabalho de achar uma impressão que comece com zeros (trabalho) e o sorteio pelo valor guardado (sorteio)
// =====================================================================
function prova(def, ctx) {
  const area = retornoArea();
  if (def.modo === 'sorteio') {
    const total = def.casas.reduce((a, c) => a + c.valor, 0), ganhos = def.casas.map(() => 0);
    let n = 0, feita = false, semente = 11;
    const sorte = () => { semente = (Math.imul(semente, 1103515245) + 12345) & 0x7fffffff; return (semente >>> 8) / 0x7fffff; };
    const linhas = def.casas.map(c => { const b = h('i', { style: 'width:0' }), q = h('td', { class: 'num' }, '0'); return { b, q, tr: h('tr', {}, h('th', { scope: 'row' }, tx(c.nome)), h('td', { class: 'num' }, c.valor), h('td', { class: 'cel-barra' }, h('span', { class: 'medida', 'aria-hidden': 'true' }, b)), q) }; });
    const M = metas([['um', { pt: 'Faça **um** sorteio', en: 'Run **one** draw' }], ['cem', { pt: 'Chegue a pelo menos **100** sorteios e compare as barras com o valor guardado', en: 'Reach at least **100** draws and compare the bars with the amount locked' }]], ctx);
    const rodar = k => { for (let j = 0; j < k; j++) { let x = sorte() * total, i = 0; while (x >= def.casas[i].valor && i < def.casas.length - 1) { x -= def.casas[i].valor; i++; } ganhos[i]++; n++; if (k === 1) area.dizer(L(`Sorteio ${n}: quem propõe o próximo bloco é ${tx(def.casas[i].nome)}.`, `Draw ${n}: the next block is proposed by ${tx(def.casas[i].nome)}.`)); }
      som('tique'); linhas.forEach((l, i) => { l.q.textContent = ganhos[i]; l.b.style.width = `${Math.round(100 * ganhos[i] / n)}%`; });
      if (k > 1) area.dizer(L(`${n} sorteios. ${def.casas.map((c, i) => `${tx(c.nome)}: ${Math.round(100 * ganhos[i] / n)}%`).join(', ')}.`, `${n} draws. ${def.casas.map((c, i) => `${tx(c.nome)}: ${Math.round(100 * ganhos[i] / n)}%`).join(', ')}.`));
      M.marcar('um'); if (n >= 100) M.marcar('cem'); feita = M.pronta(); };
    return { el: h('div', { class: 'b-prova' }, M.el, h('table', { class: 'tab-dados' }, h('caption', {}, L('Quem guardou mais tem mais chance', 'Whoever locked more has a better chance')), h('thead', {}, h('tr', {}, [L('Casa', 'House'), L('Valor guardado', 'Amount locked'), L('Parte dos sorteios', 'Share of draws'), L('Vezes', 'Times')].map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, linhas.map(l => l.tr))),
      h('div', { class: 'acoes esq' }, botao(L('Sortear uma vez', 'Draw once'), () => rodar(1)), botao(L('Sortear 50 vezes', 'Draw 50 times'), () => rodar(50))), area.el), pronta: () => feita };
  }
  const alvo = '0'.repeat(def.zeros), texto = tx(def.conteudo);
  let k = 0, feita = false, achou = false;
  const cv = azulejo('FFFF', { classe: 'grande' }), rot = code('····'), cont = h('b', {}, '0'), num = h('b', {}, '–');
  const tentar = n => { let d; for (let i = 0; i < n && !achou; i++) { k++; d = digital(textoBloco(def.n || 1, texto, def.anterior || '0000', k)); if (d.startsWith(alvo)) achou = true; }
    pintar(cv, d); rot.textContent = d; cont.textContent = num.textContent = String(k); som(achou ? 'carimbo' : 'tique');
    if (achou) { b1.disabled = b2.disabled = true; conferir.hidden = false; area.dizer(L(`Achou! Foram ${k} contas até uma impressão começar com ${alvo}.`, `Found it! It took ${k} sums until a fingerprint started with ${alvo}.`), 'ok'); conferir.focus(); }
    else area.dizer(L(`${d} não começa com ${alvo}. Mude o número e tente de novo: não há atalho.`, `${d} doesn't start with ${alvo}. Change the number and try again: there is no shortcut.`)); };
  const b1 = botao(L('Tentar um número', 'Try one number'), () => tentar(1)), b2 = botao(L(`Tentar ${def.lote || 10} seguidos`, `Try ${def.lote || 10} in a row`), () => tentar(def.lote || 10));
  const conferir = botao(L('Agora confira como uma vizinha', 'Now check it like a neighbour'), () => { if (feita) return; feita = true; conferir.disabled = true; som('ok'); area.dizer(L(`Uma conta só: com o número ${k}, dá ${rot.textContent}. Achar custou ${k}; conferir custou 1.`, `Just one sum: with number ${k}, it gives ${rot.textContent}. Finding cost ${k}; checking cost 1.`), 'ok'); ctx.aoMeta(); }, 'primario', { hidden: true });
  return { el: h('div', { class: 'b-prova' }, h('div', { class: 'prensa' }, h('div', { class: 'prensa-texto' }, h('p', { class: 'bloco-n' }, L('Bloco esperando para entrar', 'Block waiting to get in')), h('p', { class: 'bloco-txt' }, texto), h('p', {}, L('Número de tentativa: ', 'Attempt number: '), num), h('p', {}, L('Precisa começar com ', 'Must start with '), code(alvo))),
    h('div', { class: 'prensa-pecas' }, h('figure', {}, cv, h('figcaption', {}, rot)))), h('p', { class: 'contador' }, L('Contas feitas: ', 'Sums done: '), cont), h('div', { class: 'acoes esq' }, b1, b2, conferir), area.el), pronta: () => feita };
}

// =====================================================================
// 8. Selo: conferir assinaturas com a chave pública e aceitar ou recusar cada pedido
// =====================================================================
// Cada morador tem o próprio lacre. O falso copia o desenho direitinho: é por isso que só a conferência decide.
const LACRES = { Rosa: 'rosa', Bento: 'bento', Lina: 'lina', Associação: 'associacao' };
const lacreDe = de => LACRES[de.pt] ? `lacre-${LACRES[de.pt]}` : 'lacre';
const donoDe = de => de.pt === 'Associação' ? L('da Associação', 'the Association') : L(`de ${de.pt}`, de.en);
function selo(def, ctx) {
  const area = retornoArea();
  let certas = 0;
  const itens = def.pedidos.map((p, i) => {
    const texto = tx(p.texto), daMsg = digital(texto), doSelo = p.outraChave ? digital(`${texto}|x`) : digital(tx(p.original || p.texto));
    const vale = daMsg === doSelo; let decidido = false;
    const res = h('div', { class: 'selo-res', 'aria-live': 'polite' });
    const decidir = aceita => {
      if (decidido) return;
      if (aceita !== vale) { som('erro'); area.dizer(aceita ? L('As duas impressões são diferentes: este selo não vale para esta mensagem.', 'The two fingerprints differ: this seal is not valid for this message.') : L('As duas impressões são iguais: a mensagem é a mesma que a chave assinou.', 'The two fingerprints are the same: the message is the one the key signed.')); ctx.aoErro?.(`selo:${i}`); return; }
      decidido = true; certas++; li.classList.add(vale ? 'certo' : 'recusado'); sim.disabled = nao.disabled = true; som('assentar');
      res.append(rico(p.fb, 'p', { class: 'small' }));
      if (certas === def.pedidos.length) { area.dizer(L('Todos os pedidos conferidos.', 'All requests checked.'), 'ok'); ctx.aoMeta(); }
    };
    const conf = botao(L(`Conferir com a chave pública ${donoDe(p.de)}`, `Check with the public key of ${donoDe(p.de)}`), () => { conf.hidden = true; som('carimbo'); sim.disabled = nao.disabled = false;
      res.append(h('div', { class: 'selo-par' }, h('figure', {}, azulejo(daMsg), h('figcaption', {}, h('span', {}, L('Da mensagem', 'From the message')), ' ', code(daMsg))), h('figure', {}, azulejo(doSelo), h('figcaption', {}, h('span', {}, L('Do selo', 'From the seal')), ' ', code(doSelo))))); sim.focus(); }, 'alt mini');
    const sim = botao(L('Aceitar', 'Accept'), () => decidir(true), 'alt mini', { disabled: true }), nao = botao(L('Recusar', 'Refuse'), () => decidir(false), 'alt mini', { disabled: true });
    const li = h('li', { class: 'pedido' }, arte(lacreDe(p.de), 'pedido-lacre'), h('p', { class: 'doc-n' }, L(`Pedido ${i + 1} · diz ser ${donoDe(p.de)}`, `Request ${i + 1} · claims to be from ${donoDe(p.de)}`)), h('p', { class: 'doc-txt' }, texto), conf, res, h('div', { class: 'acoes esq' }, sim, nao));
    return li;
  });
  return { el: h('div', { class: 'b-selo' }, h('ol', { class: 'docs' }, itens), area.el), pronta: () => certas === def.pedidos.length };
}

// =====================================================================
// 9. Custódia: escolher como guardar a chave e testar perda, roubo e ausência
// =====================================================================
function custodia(def, ctx) {
  const area = retornoArea(), nome = `cu${++serial}`;
  let k = 0, feita = false, escolhido = null;
  const palco = h('div', {});
  function caso() {
    const c = def.casos[k]; escolhido = null;
    const res = h('ul', { class: 'eventos', 'aria-live': 'polite' });
    const testar = botao(L('Testar este arranjo', 'Test this set-up'), () => {
      const a = def.arranjos.find(x => x.id === escolhido);
      limpar(res).append(def.eventos.map(e => { const ok = a.aguenta.includes(e.id), pede = c.precisa.includes(e.id); return h('li', { class: ok ? 'bate' : 'nao-bate' }, h('b', {}, tx(e.nome)), ' ', ok ? L('aguenta', 'survives') : L('não aguenta', 'fails'), pede ? h('span', { class: 'precisa' }, L('pedido neste caso', 'needed in this case')) : null); }));
      const ok = c.precisa.every(e => a.aguenta.includes(e)) && !(c.evita || []).includes(a.id);
      if (!ok) { som('erro'); area.dizer((c.evita || []).includes(a.id) ? tx(c.fbEvita) : tx(a.fb)); ctx.aoErro?.(`custodia:${a.id}`); return; }
      som('assentar'); k++;
      area.dizer(rico(c.fb).textContent, 'ok');
      testar.disabled = true; palco.querySelectorAll('input').forEach(i => { i.disabled = true; });
      if (k === def.casos.length) { feita = true; ctx.aoMeta(); }
      else palco.append(h('div', { class: 'acoes esq' }, botao(L('Próximo caso', 'Next case'), () => { caso(); limpar(area.el); palco.querySelector('input').focus(); }, 'primario')));
    }, 'alt', { disabled: true });
    limpar(palco).append(h('p', { class: 'rodada-n' }, L(`Caso ${k + 1} de ${def.casos.length}`, `Case ${k + 1} of ${def.casos.length}`)), rico(c.texto),
      h('fieldset', { class: 'arranjos' }, h('legend', {}, L('Como guardar', 'How to keep it')), def.arranjos.map(a => h('label', { class: 'pv-op' }, h('input', { type: 'radio', name: `${nome}-${k}`, value: a.id, onchange: () => { escolhido = a.id; testar.disabled = false; som('clique'); } }), h('span', {}, h('b', {}, tx(a.nome)), h('br'), tx(a.texto))))),
      h('div', { class: 'acoes esq' }, testar), res);
  }
  caso();
  return { el: h('div', { class: 'b-custodia' }, palco, area.el), pronta: () => feita };
}

// =====================================================================
// 10. Contrato: regular a regra automática até ela acertar todos os casos (regra) e escolher de onde vem o dado (oraculo)
// =====================================================================
// a comporta em corte: a água sobe conforme a leitura, e a tábua levanta quando a regra manda abrir
function cenaComporta(def, c) {
  const v = c.leituras ? [...c.leituras].sort((a, b) => a - b)[(c.leituras.length - 1) / 2] : c.valor, marcas = c.marcas || [];
  const nivel = tx(def.unidade) === tx({ pt: 'dias', en: 'days' }) ? (marcas.includes('vazio') ? 10 : Math.max(30, 92 - v * 3)) : Math.min(100, Math.max(6, v));
  return h('div', { class: 'comporta', 'aria-hidden': 'true', style: `--nivel:${nivel}` }, arte('comporta'), h('span', { class: 'comporta-poco' }, arte('comporta-agua')),
    arte('comporta-jorro', 'comporta-jorro'), marcas.includes('gente') ? arte('barco', 'comporta-barco') : null, arte('comporta-tabua', 'comporta-tabua'), arte('comporta-frente'),
    marcas.includes('festa') ? arte('bandeirinhas', 'comporta-festa') : null);
}
function contrato(def, ctx) {
  const area = retornoArea(), nome = `ct${++serial}`;
  let feita = false;
  const uni = v => `${v} ${tx(def.unidade)}`;
  const lista = h('ul', { class: 'casos-comporta', 'aria-label': L('Casos de teste', 'Test cases') });
  // cada escolha da regra é uma plaquinha que se encaixa nela
  const plaquinha = (attrs, rot) => h('label', { class: 'plaquinha' }, h('input', attrs), h('span', {}, rot));
  let decidir, controles;
  if (def.modo === 'oraculo') {
    let fonte = null;
    const media = v => Math.round(v.reduce((a, b) => a + b, 0) / v.length), mediana = v => [...v].sort((a, b) => a - b)[(v.length - 1) / 2];
    const FONTES = { primeira: [L('Usar só o medidor 1', 'Use gauge 1 only'), v => v[0]], media: [L('Usar a média dos três', 'Use the average of the three'), media], mediana: [L('Usar o valor do meio (mediana)', 'Use the middle value (median)'), mediana] };
    decidir = c => { if (!fonte) return null; const v = FONTES[fonte][1](c.leituras); return { v, liga: v >= def.limite }; };
    controles = h('div', { class: 'regra-viva' }, h('fieldset', {}, h('legend', {}, L('De onde o contrato tira o número?', 'Where does the contract get its number?')),
      h('div', { class: 'plaquinhas' }, Object.entries(FONTES).map(([k, [r]]) => plaquinha({ type: 'radio', name: nome, value: k, onchange: () => { fonte = k; som('clique'); preencher(false); } }, r)))),
      h('p', { class: 'regra-fim' }, L(`Com ${uni(def.limite)} ou mais: `, `At ${uni(def.limite)} or more: `), h('b', {}, tx(def.acao)), L('. Com menos: ', '. Below that: '), h('b', {}, tx(def.nao)), '.'));
  } else {
    let limite = def.limites[def.inicial || 0]; const travas = new Set();
    decidir = c => ({ v: c.valor, liga: c.valor >= limite && ![...travas].some(x => (c.marcas || []).includes(x)) });
    controles = h('div', { class: 'regra-viva' },
      h('fieldset', {}, h('legend', {}, h('b', { class: 'regra-se' }, L('SE', 'IF')), ' ', tx(def.variavel), L(' for pelo menos', ' is at least')),
        h('div', { class: 'plaquinhas' }, def.limites.map((v, i) => plaquinha({ type: 'radio', name: nome, value: v, checked: i === (def.inicial || 0), onchange: () => { limite = v; som('clique'); preencher(false); } }, uni(v))))),
      (def.travas || []).length ? h('fieldset', {}, h('legend', {}, h('b', { class: 'regra-se' }, L('E', 'AND')), L(' com estas travas, se precisar', ' with these locks, if needed')),
        h('div', { class: 'plaquinhas' }, def.travas.map(tr => plaquinha({ type: 'checkbox', value: tr.id, onchange: e => { if (e.target.checked) travas.add(tr.id); else travas.delete(tr.id); som('clique'); preencher(false); } }, tx(tr.texto))))) : null,
      h('p', { class: 'regra-fim' }, h('b', { class: 'regra-se' }, L('ENTÃO', 'THEN')), ' ', tx(def.acao), '. ', h('b', { class: 'regra-se' }, L('SENÃO', 'ELSE')), ' ', tx(def.nao), '.'));
  }
  const linhas = def.casos.map(c => {
    const cena = cenaComporta(def, c), fez = h('p', { class: 'caso-fez' });
    return { c, cena, fez, li: h('li', {}, cena, h('p', { class: 'caso-t' }, tx(c.texto)),
      h('p', {}, c.leituras ? L('Medidores: ', 'Gauges: ') : L('Leitura: ', 'Reading: '), h('b', {}, c.leituras ? c.leituras.map(uni).join(', ') : uni(c.valor))),
      h('p', {}, L('A vila quer: ', 'The village wants: '), h('b', {}, tx(c.esperado ? def.acao : def.nao))), fez) };
  });
  lista.append(...linhas.map(l => l.li));
  function preencher(testou) {
    let certas = 0;
    linhas.forEach(({ c, cena, fez, li }) => {
      const d = testou ? decidir(c) : null, ok = d && d.liga === c.esperado; if (ok) certas++;
      cena.classList.toggle('aberta', !!d?.liga); li.className = d ? (ok ? 'bate' : 'nao-bate') : '';
      fez.textContent = d ? `${ok ? '✓' : '✗'} ${L('A regra fez: ', 'The rule did: ')}${tx(d.liga ? def.acao : def.nao)}` : L('A regra ainda não foi testada', 'The rule has not been tested yet');
    });
    return certas;
  }
  const testar = botao(L('Testar a regra', 'Test the rule'), () => {
    if (feita) return;
    if (def.modo === 'oraculo' && !decidir(def.casos[0])) { area.dizer(L('Escolha primeiro de onde vem o número.', 'First choose where the number comes from.')); return; }
    const certas = preencher(true);
    if (certas === def.casos.length) { feita = true; testar.disabled = true; controles.querySelectorAll('input').forEach(x => { x.disabled = true; }); area.dizer(rico(def.fb).textContent, 'ok'); ctx.aoMeta(); }
    else { som('erro'); const p = def.casos.find(c => decidir(c).liga !== c.esperado); area.dizer(L(`${certas} de ${def.casos.length} casos certos. `, `${certas} of ${def.casos.length} cases right. `) + tx(p.fb)); ctx.aoErro?.(`contrato:${certas}`); }
  }, 'primario');
  preencher(false);
  return { el: h('div', { class: 'b-contrato' }, controles, h('div', { class: 'acoes esq' }, testar), area.el, lista), pronta: () => feita };
}

// =====================================================================
// 11. Árvore: as perguntas que decidem se um caso precisa mesmo de blockchain
// =====================================================================
function arvore(def, ctx) {
  const area = retornoArea();
  let k = 0, no = def.raiz, feita = false;
  const palco = h('div', {}), rastro = h('ol', { class: 'rastro-arvore' });
  function mostrar() {
    const c = def.casos[k], n = def.nos[no];
    if (n.fim) {
      som('ok'); k++;
      const ultimo = k === def.casos.length;
      limpar(palco).append(h('div', { class: `folha-arvore fim-${n.fim}` }, h('p', { class: 'kicker' }, L('Conclusão', 'Conclusion')), h('p', { class: 'folha-arvore-t' }, tx(n.texto)), rico(c.fb)),
        ultimo ? null : h('div', { class: 'acoes esq' }, botao(L('Próximo caso', 'Next case'), () => { no = def.raiz; limpar(rastro); limpar(area.el); mostrar(); palco.querySelector('button').focus(); }, 'primario')));
      if (ultimo) { feita = true; ctx.aoMeta(); }
      return;
    }
    const r = c.respostas[no];
    const resp = v => botao(v ? L('Sim', 'Yes') : L('Não', 'No'), () => {
      if (v !== r.certa) { som('erro'); area.dizer(rico(r.fb).textContent); ctx.aoErro?.(`arvore:${no}`); return; }
      som('assentar'); limpar(area.el);
      rastro.append(h('li', {}, tx(n.pergunta), ' ', h('b', {}, v ? L('Sim', 'Yes') : L('Não', 'No'))));
      no = v ? n.sim : n.nao; mostrar(); palco.querySelector('button')?.focus();
    }, 'alt');
    limpar(palco).append(h('p', { class: 'rodada-n' }, L(`Caso ${k + 1} de ${def.casos.length}`, `Case ${k + 1} of ${def.casos.length}`)), rico(c.texto, 'p', { class: 'caso' }), h('p', { class: 'no-pergunta' }, tx(n.pergunta)), h('div', { class: 'acoes esq' }, resp(true), resp(false)));
  }
  mostrar();
  return { el: h('div', { class: 'b-arvore' }, palco, rastro, area.el), pronta: () => feita };
}

// =====================================================================
// 12. Parecer: montar a recomendação da vila e receber a nota por critério. Há mais de uma resposta boa.
// =====================================================================
export function avaliarParecer(def, esc) {
  const rec = esc[def.partes[0].id]?.[0], pontos = Object.fromEntries(def.criterios.map(c => [c.id, 0])), criticos = [], notas = [];
  for (const p of def.partes) for (const id of esc[p.id] || []) {
    const o = p.opcoes.find(x => x.id === id), v = (o.por && o.por[rec]) || o;
    for (const [c, n] of Object.entries(v.pontos || {})) pontos[c] += n;
    if (v.critico) criticos.push(v.critico); else if (v.nota) notas.push(v.nota);
  }
  for (const c of def.criterios) pontos[c.id] = Math.max(0, Math.min(c.max, pontos[c.id]));
  const total = Object.values(pontos).reduce((a, b) => a + b, 0);
  // nota alta não compensa critério vazio: um parecer sem motivo ligado ao caso não passa
  const zerados = def.criterios.filter(c => pontos[c.id] < 1);
  return { pontos, total, criticos, notas, zerados, passou: total >= def.minimo && !criticos.length && !zerados.length };
}
function parecer(def, ctx) {
  const area = h('div', { class: 'parecer-nota', 'aria-live': 'polite' }), nome = `pa${++serial}`;
  const esc = Object.fromEntries(def.partes.map(p => [p.id, []]));
  let feita = false;
  // uma parte por vez: o que já foi escolhido vai sendo escrito na folha do parecer, e dá para mudar qualquer linha
  // as seis partes são seis peças encadeadas: a impressão de cada uma depende do que foi escrito nela e na anterior
  const impressoes = () => { let ant = '0000'; return def.partes.map(p => { if (!esc[p.id].length) return null; ant = digital(`${esc[p.id].join('+')}|${ant}`); return ant; }); };
  const DESENHO = { rec: 'mundo-10', quem: 'mundo-04', guarda: 'mundo-01', risco: 'sem-lasca', comp: 'mundo-02', just: 'mundo-05' };
  const fita = h('ol', { class: 'parecer-fita', 'aria-hidden': 'true' });
  const folha = h('ol', { class: 'parecer-folha', 'aria-label': L('O parecer até aqui', 'The verdict so far') }), mesa = h('div', {});
  let parte = 0;
  function escrever(foco) {
    limpar(folha).append(def.partes.map((p, i) => (esc[p.id].length && i !== parte ? h('li', {},
      h('p', { class: 'folha-t' }, tx(p.titulo)), esc[p.id].map(id => rico(p.opcoes.find(o => o.id === id).texto)),
      feita ? null : botao(L('Mudar', 'Change'), () => { parte = i; limpar(area); escrever(true); }, 'alt mini', { 'aria-label': `${L('Mudar', 'Change')}: ${tx(p.titulo)}` })) : null)));
    limpar(fita).append(impressoes().map((v, i) => h('li', { class: i === parte ? 'agora' : '' }, v ? azulejo(v) : null)));
    folha.hidden = !folha.children.length;
    const p = def.partes[parte];
    entregar.hidden = !!p;
    limpar(mesa);
    if (!p) { if (foco) entregar.focus(); return; }
    const pronto = botao(L('Escrever no parecer', 'Write it in the verdict'), () => { som('assentar'); const k = def.partes.findIndex(x => !esc[x.id].length); parte = k < 0 ? def.partes.length : k; escrever(true); }, 'alt', { disabled: !esc[p.id].length });
    mesa.append(arte(`conq-${DESENHO[p.id] || 'mundo-01'}`, 'parecer-desenho'), h('fieldset', { class: 'parecer-parte' }, h('legend', {}, L(`Parte ${parte + 1} de ${def.partes.length}. `, `Part ${parte + 1} of ${def.partes.length}. `), tx(p.titulo)), p.varias ? h('p', { class: 'small' }, L(`Escolha até ${p.varias}.`, `Choose up to ${p.varias}.`)) : null,
      p.opcoes.map(o => h('label', { class: 'pv-op' }, h('input', { type: p.varias ? 'checkbox' : 'radio', name: `${nome}-${p.id}`, value: o.id, checked: esc[p.id].includes(o.id), onchange: e => {
        if (!p.varias) esc[p.id] = [o.id];
        else if (e.target.checked) { if (esc[p.id].length >= p.varias) { e.target.checked = false; anunciar(L(`No máximo ${p.varias}.`, `At most ${p.varias}.`)); return; } esc[p.id].push(o.id); }
        else esc[p.id] = esc[p.id].filter(x => x !== o.id);
        pronto.disabled = !esc[p.id].length; som('clique');
      } }), rico(o.texto, 'span')))), h('div', { class: 'acoes esq' }, pronto));
    if (foco) { mesa.querySelector('input').focus({ preventScroll: true }); fita.scrollIntoView({ block: 'start' }); }
  }
  const entregar = botao(L('Entregar o parecer', 'Hand in the verdict'), () => {
    const r = avaliarParecer(def, esc);
    limpar(area).append(h('table', { class: 'tab-dados' }, h('caption', {}, L(`Nota do parecer: ${r.total} de 100`, `Verdict score: ${r.total} out of 100`)), h('tbody', {}, def.criterios.map(c => h('tr', {}, h('th', { scope: 'row' }, tx(c.nome)), h('td', { class: 'cel-barra' }, h('span', { class: 'medida', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(100 * r.pontos[c.id] / c.max)}%` }))), h('td', { class: 'num' }, `${r.pontos[c.id]}/${c.max}`))))),
      ...r.criticos.map(x => h('p', { class: 'critico' }, h('b', {}, L('Erro grave: ', 'Serious mistake: ')), tx(x))), ...r.notas.slice(0, 3).map(x => h('p', { class: 'small' }, tx(x))),
      r.passou ? h('p', { class: 'ok' }, tx(def.fb)) : h('p', {}, L(`A Câmara pede ${def.minimo} pontos, nenhum erro grave e nenhum critério com zero. Ajuste e entregue de novo.`, `The Council asks for ${def.minimo} points, no serious mistakes and no criterion at zero. Adjust and hand it in again.`), ...(r.zerados.length ? [' ', L('Ficou com zero: ', 'At zero: '), r.zerados.map(c => tx(c.nome)).join(', '), '.'] : [])));
    if (r.passou && !feita) { feita = true; entregar.disabled = true; escrever(); ctx.aoMeta(); }
    else if (!r.passou) { som('erro'); ctx.aoErro?.(`parecer:${r.total}`); }
  }, 'primario');
  escrever();
  return { el: h('div', { class: 'b-parecer' }, h('div', { class: 'carta-camara' }, arte('lacre-camara', 'carta-lacre'), rico(def.caso)), fita, folha, mesa, h('div', { class: 'acoes esq' }, entregar), area), pronta: () => feita };
}

const TIPOS = { classificar, ordenar, impressao, corrente, casas, consenso, prova, selo, custodia, contrato, arvore, parecer };
export function criarBancada(def, ctx) {
  const f = TIPOS[def.tipo];
  if (!f) throw new Error(`bancada desconhecida: ${def.tipo}`);
  return f(def, ctx);
}
