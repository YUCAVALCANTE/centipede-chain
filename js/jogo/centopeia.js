// Centipede.chain: a centopeia viva, montada com as peças pintadas em img/arte (cauda, segmentos, patas e cabeça).
// O corpo é uma corrente: cada segmento se apoia no da frente. As patas andam em onda, de trás para a frente, como nas
// lacraias de verdade, e só se mexem quando o corpo avança. Com "sem-movimento" ligado, ela fica inteira e parada.
import { h } from './ui.js';
import { azulejo } from './azulejo.js';

const PASTA = new URL('../../img/arte/', import.meta.url);
const NOMES = ['segmento', 'pata', 'cauda', 'cabeca'];
let pecas = null;
function carregar() {
  pecas = pecas || Promise.all(NOMES.map(n => new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok([n, i]); i.onerror = falha; i.src = new URL(`${n}.webp`, PASTA).href; }))).then(Object.fromEntries);
  return pecas;
}
const PASSO = 60, CAUDA = 138, CABECA = 176, ALTO = 226, EIXO = 122, CHAO = 220, PERNA = 1.16; // medidas do desenho
const larguraDe = n => CAUDA + PASSO * n + CABECA;
const parado = () => document.documentElement.classList.contains('sem-movimento');

// n: quantos segmentos; altura: altura máxima do desenho em px. A escala diminui se a largura da caixa for pouca.
// pos: 0 a 1, onde a centopeia fica na largura livre (0 = esquerda, 1 = direita). pelaCabeca: a cabeça é que marca a posição.
// ergue: 0 a 1, quanto a frente do corpo se levanta do chão, como a lacraia faz para alcançar o alto (fim de lição e certificado).
// marcas: impressões das lições concluídas, em ordem. Cada segmento carrega a peça de uma delas, presa à do segmento de trás.
export function centopeia({ n = 9, altura = 90, classe = '', pos = 0, pelaCabeca = false, marcas = [], ergue = 0 } = {}) {
  // a primeira da vila já nasce com o bloco de abertura; os segmentos sem peça levam a vaga, que a próxima lição pinta
  const blocos = (marcas.length ? marcas.slice(-n) : ['7A3C']).map(m => azulejo(m));
  // giro de cada segmento da frente quando ela se ergue, do último (junto da cabeça) para trás
  const CURVA = [.42, .72, .78, .56, .28, .1], topoAlto = ALTO + 196 * ergue;
  const cv = h('canvas', { class: `centopeia ${classe}`, 'aria-hidden': 'true' });
  const c = cv.getContext('2d');
  let P = null, W = 0, H = 0, k = 1, x = null, alvo = pos, reacao = null, t0 = 0, quadro = 0, visivel = false, ultimo = 0, andou = 0;

  function medir() {
    const r = cv.getBoundingClientRect();
    if (!r.width) return false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    k = Math.min(altura / topoAlto, H / topoAlto, W / larguraDe(n));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (x == null) x = destino();
    return true;
  }
  const destino = () => {
    const livre = Math.max(0, W - larguraDe(n) * k);
    return pelaCabeca ? Math.max(0, Math.min(livre, alvo * W - (larguraDe(n) - 40) * k)) : alvo * livre;
  };

  function peca(nome, px, py, giro, ax, ay, e = 1) {
    const i = P[nome];
    c.save(); c.translate(px, py); c.rotate(giro); c.scale(e, e); c.drawImage(i, -ax, -ay, i.width / 2, i.height / 2); c.restore();
  }
  function desenhar(t) {
    c.clearRect(0, 0, W, H);
    c.save(); c.translate(x, H - ALTO * k); c.scale(k, k);
    const vivo = !parado();
    const fase = andou / (k * 26);
    let salto = 0, onda = vivo ? 2.4 : 2;
    if (reacao) {
      const u = (t - t0) / 1100;
      if (u > 1) reacao = null;
      else if (reacao === 'erro') salto = 10 * Math.sin(Math.min(1, u * 2) * Math.PI);
      else salto = -24 * Math.sin(u * Math.PI) * Math.abs(Math.sin(u * Math.PI * (reacao === 'festa' ? 4 : 2)));
    }
    const eixo = i => EIXO + Math.sin(i * .62 + (vivo ? t / 900 : 0)) * onda + (reacao && reacao !== 'erro' ? salto * Math.max(0, Math.sin(((t - t0) / 1100) * 5 - (n - i) * .35)) : 0);
    const plano = i => CAUDA + PASSO * (i + .5);
    const giro = i => -(CURVA[n - 1 - i] || 0) * ergue * (vivo ? 1 + .05 * Math.sin(t / 1100) : 1);
    // onde cada segmento fica: no chão, em linha; na frente erguida, cada um continua do ponto em que o de trás terminou
    const lugares = []; let dx = 0, dy = 0;
    for (let i = 0; i <= n; i++) {
      if (i) { const a = giro(i - 1) * .5 + giro(Math.min(i, n - 1)) * .5; dx += PASSO * (Math.cos(a) - 1); dy += PASSO * Math.sin(a); }
      lugares.push([plano(i) + dx, dy]);
    }
    const X = i => i < 0 ? plano(i) : lugares[Math.min(n, i)][0];
    const Y = i => eixo(i) + (i < 0 ? 0 : lugares[Math.min(n, Math.ceil(i))][1]);
    const ang = i => Math.atan2(eixo(i + 1) - eixo(i - 1), PASSO * 2) + (i < 0 ? 0 : giro(i));
    const pata = (i, longe) => {
      // as da frente apontam para a frente e as de trás para trás, abertas como num leque
      const a = Math.sin(fase - i * .95 + (longe ? Math.PI : 0)) * (vivo ? .16 : .1) + .62 * (.45 - i / n);
      const sobe = Math.max(0, Math.cos(fase - i * .95 + (longe ? Math.PI : 0))) * (andou !== ultimo ? 5 : 0);
      // inclinada, a pata alcançaria menos: cresce o tanto que falta para pisar no chão
      const passada = .62 * (.45 - i / n), e = PERNA * Math.min(1.42, 66 / (66 * Math.cos(passada) + 30 * Math.sin(passada)));
      const g = i < 0 ? 0 : giro(i);
      if (g < -.15) { // fora do chão, a pata acompanha o corpo
        const px = longe ? 24 : -8, py = longe ? 16 : 22;
        peca('pata', X(i) + px * Math.cos(g) - py * Math.sin(g), Y(i) + px * Math.sin(g) + py * Math.cos(g), g + (longe ? .1 : -.05) + (vivo ? Math.sin(t / 420 + i) * .07 : 0), 12, 14, 1);
        return;
      }
      peca('pata', X(i) + (longe ? 24 : -8), Y(i) + (longe ? 16 : 22) - sobe, a, 12, 14, e);
    };
    // sombra em pinceladas no chão, na linha em que as patas pisam
    c.fillStyle = '#7ea2d8'; c.globalAlpha = .5;
    // debaixo da parte erguida ela vai afinando até sumir
    for (let i = -1; i < n + 1; i++) {
      const perto = ergue && i >= 0 ? 1 + giro(Math.min(i, n - 1)) / .5 : 1;
      if (perto <= 0 || (ergue && i >= n - 2)) continue;
      c.beginPath(); c.ellipse(X(i) + 8, CHAO - (i & 1) * 2, 44 * perto, 4.5 * perto, 0, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    for (let i = -1; i < n; i++) pata(i, true);
    peca('cauda', CAUDA, eixo(-.5), ang(0) * .6, 138, 42);
    for (let i = 0; i < n; i++) peca('segmento', X(i), Y(i), ang(i), 48, 42);
    for (let i = 0; i < n; i++) {
      const b = blocos[i];
      c.save(); c.translate(X(i) - 2, Y(i) - 4); c.rotate(ang(i));
      if (i && b) { c.strokeStyle = '#0e2a66'; c.lineWidth = 9; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-14, 0); c.stroke(); c.strokeStyle = '#f5f4ee'; c.lineWidth = 4; c.stroke(); }
      if (b) { c.fillStyle = '#0e2a66'; c.fillRect(-21, -21, 42, 42); c.fillStyle = '#f5f4ee'; c.fillRect(-18.5, -18.5, 37, 37); c.drawImage(b, -16.5, -16.5, 33, 33); }
      else { c.fillStyle = '#f5f4ee99'; c.fillRect(-17, -17, 34, 34); c.strokeStyle = '#0e2a66'; c.lineWidth = 2.5; c.setLineDash([6, 4]); c.strokeRect(-17, -17, 34, 34); }
      c.restore();
    }
    const acena = vivo ? Math.sin(t / 1300) * .035 : 0;
    const g = giro(n - 1) * .5; // a cabeça nivela um pouco, para olhar em frente
    const cx = ergue ? (X(n - 1) + X(n)) / 2 : plano(n - .5), cy = ergue ? (Y(n - 1) + Y(n)) / 2 : eixo(n - .5);
    peca('cabeca', cx - 4, cy + (reacao === 'erro' ? salto : salto * .4), acena + g + (reacao === 'erro' ? .12 : 0), 26, 92);
    for (let i = -1; i < n; i++) pata(i, false);
    c.restore();
  }
  function passo(t) {
    quadro = 0;
    if (!visivel || !cv.isConnected || !P) return;
    const d = destino() - x;
    ultimo = andou;
    if (Math.abs(d) > .5) { const v = parado() ? d : Math.sign(d) * Math.min(Math.abs(d), Math.max(.7, Math.abs(d) * .03)); x += v; andou += v; }
    desenhar(t);
    if (!parado() || Math.abs(d) > .5) quadro = requestAnimationFrame(passo);
  }
  const acordar = () => { if (!quadro && visivel && P) quadro = requestAnimationFrame(passo); };
  new IntersectionObserver(es => { visivel = es.at(-1).isIntersecting; acordar(); }).observe(cv);
  new ResizeObserver(() => { x = null; if (medir()) { if (P && parado()) desenhar(0); acordar(); } }).observe(cv);
  carregar().then(p => { P = p; if (medir()) { desenhar(0); acordar(); } }).catch(() => {});
  cv.reagir = tipo => { if (parado()) return; reacao = tipo; t0 = performance.now(); acordar(); };
  cv.irPara = p => { alvo = Math.max(0, Math.min(1, p)); if (parado() && P && medir()) { x = destino(); desenhar(0); } acordar(); };
  return cv;
}
export const reagir = (el, tipo) => el?.reagir?.(tipo);
// A centopeia cresce com o que a pessoa conclui: de 7 até os 21 segmentos da lacraia adulta
export const segmentosDe = (feitas, total) => 7 + Math.round(14 * feitas / Math.max(1, total));
