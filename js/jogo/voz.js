// Centipede.chain: a voz do bicho, calculada na hora com Web Audio, sem arquivo. Tem controle próprio nos ajustes, separado dos sons
// do jogo. Toca quando a pessoa termina uma lição ou clica no bicho; nunca sozinha.
let ligada = true, a = null, saida = null;
export const vozLigada = () => ligada;
export function ligarVoz(v) { ligada = !!v; }

const vezes = (n, f) => { for (let i = 0; i < n; i++) f(i); };
function falar(t) {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const batida = (f, t, d, v, tipo = 'triangle', cai = 0.55) => tom(f, t, d, v, tipo, { ate: f * cai, ataque: 0.003 });
  vezes(30, i => batida(1500 + (i % 5) * 260, t + i * .032, .014, .25 + .4 * Math.sin(Math.PI * (i + 1) / 31), 'triangle')); return 1.05;
}
let ultima = 0;
export function vozDoBicho() {
  if (!ligada || document.hidden || performance.now() - ultima < 900) return;
  try {
    if (!a) { a = new (window.AudioContext || window.webkitAudioContext)(); saida = a.createGain(); saida.gain.value = 0.36; saida.connect(a.destination); }
    if (a.state === 'suspended') a.resume();
    ultima = performance.now(); falar(a.currentTime + 0.02);
  } catch { /* sem áudio, sem problema */ }
}
