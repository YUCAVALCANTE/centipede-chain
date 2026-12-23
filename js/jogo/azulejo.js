// Centipede.chain: pinta na hora, em canvas, o azulejo de uma impressão digital de quatro sinais.
// Os 16 bits escolhem 8 decisões de 4 opções cada (miolo, pétalas, tom, cantos, anel, meio dos lados, traço e fundo):
// impressões diferentes dão peças diferentes, e a pessoa compara duas impressões de relance. O texto equivalente
// é sempre a própria impressão, que aparece escrita ao lado.
import { h } from './ui.js';

const RAMPA = [[0, 247, 246, 240], [.18, 206, 219, 238], [.42, 118, 156, 212], [.68, 45, 92, 176], [.86, 24, 58, 134], [1, 13, 34, 86]];
const cor = new Uint8Array(256 * 3);
for (let i = 0; i < 256; i++) {
  const d = i / 255; let k = 1; while (d > RAMPA[k][0]) k++;
  const a = RAMPA[k - 1], b = RAMPA[k], t = (d - a[0]) / (b[0] - a[0]);
  for (let c = 0; c < 3; c++) cor[i * 3 + c] = Math.round(a[c + 1] + (b[c + 1] - a[c + 1]) * t);
}

// Ruído lento e fino, calculado uma vez: a granulação da tinta
const LADO = 144;
let ruido = null;
function granulacao() {
  if (ruido) return ruido;
  let s = 7; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) - .5;
  const camada = passo => {
    const n = Math.ceil(LADO / passo) + 2, g = Array.from({ length: n * n }, r);
    return (x, y) => { const u = x / passo, v = y / passo, i = u | 0, j = v | 0, fx = u - i, fy = v - j; return (g[j * n + i] * (1 - fx) + g[j * n + i + 1] * fx) * (1 - fy) + (g[(j + 1) * n + i] * (1 - fx) + g[(j + 1) * n + i + 1] * fx) * fy; };
  };
  const a = camada(34), b = camada(9), c = camada(2.4);
  ruido = new Float32Array(LADO * LADO);
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) ruido[y * LADO + x] = a(x, y) * .4 + b(x, y) * .26 + c(x, y) * .2;
  return ruido;
}

const cinza = d => { const v = Math.round(255 * (1 - d)); return `rgb(${v},${v},${v})`; };
function gota(c, d, comp, larg) { // pétala do centro para fora
  c.fillStyle = cinza(d); c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(larg, -comp * .3, larg * .9, -comp * .8, 0, -comp); c.bezierCurveTo(-larg * .9, -comp * .8, -larg, -comp * .3, 0, 0); c.fill();
}
const disco = (c, x, y, r, d) => { c.fillStyle = cinza(d); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const volta = (c, n, fn, giro = 0) => { for (let k = 0; k < n; k++) { c.save(); c.rotate(giro + k * 2 * Math.PI / n); fn(); c.restore(); } };
const losango = (c, x, y, r, d) => { c.fillStyle = cinza(d); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.fill(); };

function desenho(c, v) {
  const [miolo, petala, tom, canto, anel, meio, traco, fundo] = Array.from({ length: 8 }, (_, k) => (v >> (k * 2)) & 3);
  const T = [.92, .74, .56, .84][tom], T2 = [.42, .3, .88, .2][tom];
  c.fillStyle = cinza([.02, .02, .13, .3][fundo]); c.fillRect(-72, -72, 144, 144);
  // cantos: quando as peças se juntam numa parede, os cantos fecham um desenho maior
  c.lineWidth = 5; c.strokeStyle = cinza(.88);
  for (const [x, y] of [[-72, -72], [72, -72], [72, 72], [-72, 72]]) {
    if (canto === 0) { disco(c, x, y, 34, T); disco(c, x, y, 22, .03); disco(c, x, y, 11, .85); }
    else if (canto === 1) losango(c, x, y, 40, T), losango(c, x, y, 22, .05);
    else if (canto === 2) for (const r of [40, 29, 18]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
    else { c.save(); c.translate(x, y); volta(c, 4, () => gota(c, T, 46, 13), Math.PI / 4); c.restore(); }
  }
  // meio dos lados
  for (const [x, y] of [[0, -72], [72, 0], [0, 72], [-72, 0]]) {
    if (meio === 1) disco(c, x, y, 13, .8);
    else if (meio === 2) losango(c, x, y, 17, .62);
    else if (meio === 3) { disco(c, x, y, 17, .4); disco(c, x, y, 8, .02); }
  }
  // pétalas
  if (petala === 0) volta(c, 4, () => { gota(c, T, 56, 17); gota(c, T2, 40, 8); });
  else if (petala === 1) volta(c, 8, () => gota(c, T, 48, 10));
  else if (petala === 2) { volta(c, 4, () => gota(c, T2, 50, 15), Math.PI / 4); volta(c, 4, () => gota(c, T, 54, 12)); }
  else volta(c, 4, () => { c.fillStyle = cinza(T); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(34, -14, 24, -54); c.quadraticCurveTo(6, -30, 0, 0); c.fill(); });
  // anel
  c.strokeStyle = cinza(.9); c.lineWidth = 4;
  if (anel === 1) { c.beginPath(); c.arc(0, 0, 34, 0, 7); c.stroke(); }
  else if (anel === 2) volta(c, 12, () => disco(c, 0, -38, 4.2, .9));
  else if (anel === 3) { c.save(); c.rotate(Math.PI / 4); c.strokeRect(-29, -29, 58, 58); c.restore(); }
  // miolo
  if (miolo === 0) { disco(c, 0, 0, 15, .02); disco(c, 0, 0, 8, .94); }
  else if (miolo === 1) { losango(c, 0, 0, 20, .02); losango(c, 0, 0, 11, .94); }
  else if (miolo === 2) { disco(c, 0, 0, 18, .94); volta(c, 4, () => gota(c, .02, 15, 5)); }
  else { disco(c, 0, 0, 17, .02); volta(c, 6, () => disco(c, 0, -9, 3.6, .9)); disco(c, 0, 0, 3.6, .9); }
  // riscos finos do pincel, nas diagonais
  if (traco) { c.strokeStyle = cinza(.86); c.lineWidth = 2.6; volta(c, 4, () => { c.beginPath(); if (traco === 1) { c.moveTo(0, -30); c.lineTo(0, -52); } else if (traco === 2) { c.moveTo(-6, -42); c.quadraticCurveTo(0, -54, 6, -42); } else { c.moveTo(-8, -36); c.lineTo(0, -48); c.lineTo(8, -36); } c.stroke(); }, Math.PI / 4); }
}

function queimar(cv, semente, barro) {
  const N = cv.width, e = N / LADO;
  const c = cv.getContext('2d', { willReadFrequently: true });
  const im = c.getImageData(0, 0, N, N), p = im.data, g = granulacao();
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const i = (py * N + px) * 4, x = px / e, y = py / e;
    // o ruído anda com a semente e volta como num espelho, para não deixar emenda
    let nx = (x + semente * 13 | 0) % (2 * LADO); if (nx >= LADO) nx = 2 * LADO - 1 - nx;
    // a pincelada treme um pouco
    let d = 255 - p[i];
    d *= 1 + g[(y | 0) * LADO + nx] * Math.min(1, 1.2 - d / 330);
    const borda = Math.min(x, y, LADO - 1 - x, LADO - 1 - y);
    const luz = Math.max(0, 1 - Math.hypot(x / LADO - .3, y / LADO - .22) / .8) ** 2 * 9 - (borda < 5 ? (5 - borda) * 3.4 : 0);
    const k = Math.max(0, Math.min(255, d | 0)) * 3;
    p[i] = cor[k] + luz; p[i + 1] = cor[k + 1] + luz; p[i + 2] = cor[k + 2] + luz;
    if (barro && Math.hypot(x - LADO * barro[0], y - LADO * barro[1]) < 17 + 5 * Math.sin(Math.atan2(y - LADO * barro[1], x - LADO * barro[0]) * 7)) { p[i] = 178; p[i + 1] = 98; p[i + 2] = 62; }
  }
  c.putImageData(im, 0, 0);
}

// Devolve um <canvas> com a peça da impressão dada. lascado: mostra o barro numa quina (peça que não encaixa mais).
export function azulejo(impressao, { classe = '', lascado = false, nitidez = 1 } = {}) {
  const cv = h('canvas', { class: `azulejo ${classe}`, width: LADO * nitidez, height: LADO * nitidez, 'aria-hidden': 'true' });
  pintar(cv, impressao, { lascado });
  return cv;
}
export function pintar(cv, impressao, { lascado = false } = {}) {
  const v = parseInt(impressao, 16) || 0;
  const c = cv.getContext('2d', { willReadFrequently: true });
  const e = cv.width / LADO;
  c.setTransform(e, 0, 0, e, cv.width / 2, cv.width / 2);
  desenho(c, v);
  c.setTransform(1, 0, 0, 1, 0, 0);
  queimar(cv, v % 97, lascado ? [1, 0] : null);
  cv.dataset.digital = impressao;
}
