// Centipede.chain: peças de tela.
import { tx, L } from './i18n.js';

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    // estilo pelo CSSOM (a política de segurança da página não aceita o atributo style)
    else if (k === 'style') String(v).split(';').forEach(d => { const i = d.indexOf(':'); if (i > 0) el.style.setProperty(d.slice(0, i).trim(), d.slice(i + 1).trim()); });
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

// Elementos SVG (h() cria HTML)
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

// Esvazia o elemento e devolve um append que ignora null/false (o append nativo escreveria "null")
export const limpar = el => {
  el.replaceChildren();
  return { append: (...k) => { el.append(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; } };
};

// Retratos: Centipede (lacraia-gigante, a guia), Caco (caracol aprendiz) e Mestre Ouri (ouriço mentor), cada um num azulejo.
// Poses: feliz (acertou), susto (errou) e olha (examina a peça, nas bancadas); sem pose, o retrato de sempre.
const QUEM = { centipede: ['Centipede', 'Centipede'], caco: ['Caco', 'Caco'], ouri: ['Mestre Ouri', 'Master Ouri'] };
const enderecoRetrato = (quem, pose) => new URL(`../../img/arte/fala-${QUEM[quem] ? quem : 'centipede'}${pose ? `-${pose}` : ''}.webp`, import.meta.url).href;
export function retrato(quem, pose = '', classe = '') {
  return h('img', { src: enderecoRetrato(quem, pose), alt: '', width: 96, height: 96, class: `retrato retrato-${quem} ${classe}` });
}
// Troca a pose de um retrato que já está na tela
export const posar = (el, quem, pose) => { if (el) el.src = enderecoRetrato(quem, pose); };
// As reações chegam antes da resposta, para o retrato não piscar na hora de trocar
export const preparar = quem => ['feliz', 'susto'].forEach(p => { new Image().src = enderecoRetrato(quem, p); });
export const nomeQuem = q => L(...(QUEM[q] || QUEM.centipede));

export function fala(quem, pose, ...conteudo) {
  return h('div', { class: `fala fala-${quem}` }, retrato(quem, pose), h('div', { class: 'fala-balao' }, h('p', { class: 'fala-quem' }, nomeQuem(quem)), ...conteudo));
}

// Texto do conteúdo com **destaque** e _Fonte: ..._ (só negrito e nota de fonte; nada de HTML vindo do JSON)
export function rico(o, tag = 'p', attrs = {}) {
  const el = h(tag, attrs);
  String(tx(o)).split(/(\*\*[^*]+\*\*|_[^_]+_$)/).forEach(p => {
    if (/^\*\*[^*]+\*\*$/.test(p)) el.append(h('strong', {}, p.slice(2, -2)));
    else if (/^_[^_]+_$/.test(p)) el.append(h('small', { class: 'fonte' }, p.slice(1, -1)));
    else if (p) el.append(p);
  });
  return el;
}

export { L };
