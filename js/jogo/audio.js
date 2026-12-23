// Centipede.chain: sons sintetizados na hora (WebAudio), sem arquivos. O tema é a oficina de azulejos:
// louça que tilinta (parciais inarmônicos curtos), peça assentada na massa e um sino pequeno de praça.
// Ficam ligados por padrão e o botão do topo desliga; nada toca antes da primeira interação (regra dos navegadores).
let ligado = true, AC = null, saida = null;
export const somLigado = () => ligado;
export function ligarSom(v) { ligado = !!v; }

function ctx() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    saida = AC.createGain(); saida.gain.value = 0.1;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
    saida.connect(lp); lp.connect(AC.destination);
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function parcial(f, t, dur, vol, tipo = 'sine') {
  const o = AC.createOscillator(), e = AC.createGain();
  o.type = tipo; o.frequency.value = f;
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + 0.003); e.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(e).connect(saida); o.start(t); o.stop(t + dur + 0.03);
}
// Louça: os parciais não são múltiplos exatos, por isso soa a porcelana e não a apito
const louca = (t, f = 1400, dur = .35, vol = .7) => [[1, 1, 1], [2.76, .5, .6], [5.4, .25, .35]].forEach(([m, v, d]) => parcial(f * m, t, dur * d, vol * v));
const sino = (t, f, dur = .9, vol = .7) => [[1, 1, 1], [2, .4, .7], [3.01, .22, .45], [4.2, .12, .3]].forEach(([m, v, d]) => parcial(f * m, t, dur * d, vol * v));
// Baque surdo: a peça batendo na massa
function massa(t, f = 130, dur = .14, vol = 1) {
  const o = AC.createOscillator(), e = AC.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + dur);
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(e).connect(saida); o.start(t); o.stop(t + dur + 0.03);
}
const N = { G4: 392, A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784, A5: 880, C6: 1046.5, E6: 1318.5 };
const SONS = {
  clique: t => louca(t, 2100, .12, .3),
  mover: t => { massa(t, 170, .07, .4); louca(t + .02, 1700, .12, .3); },
  assentar: t => { massa(t, 140, .13, .9); louca(t + .03, 1250, .3, .5); },
  passo: t => louca(t, 1250, .25, .5),
  tique: t => louca(t, 2600, .07, .2),
  virar: t => { louca(t, 1500, .16, .3); },
  carimbo: t => { massa(t, 95, .16, 1); massa(t + .05, 180, .06, .5); },
  ok: t => { massa(t, 140, .1, .5); sino(t + .03, N.E5, .6, .6); sino(t + .13, N.A5, .9, .6); },
  erro: t => { massa(t, 120, .2, .9); louca(t + .04, 620, .3, .4); louca(t + .11, 540, .25, .3); },
  fim: t => { [N.C5, N.E5, N.G5].forEach((f, i) => sino(t + i * .11, f, .8, .6)); sino(t + .36, N.C6, 1.4, .7); },
  conquista: t => { [N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, i) => sino(t + i * .08, f, .7, .5)); sino(t + .5, N.E6, 1.4, .5); },
  nivel: t => { [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6].forEach((f, i) => sino(t + i * .07, f, .6, .5)); [0, .06, .12, .2].forEach((d, i) => louca(t + .5 + d, 1400 + i * 300, .3, .4)); },
};
export function som(tipo) {
  if (!ligado || !SONS[tipo]) return;
  try { const c = ctx(); SONS[tipo](c.currentTime + 0.01); } catch { /* sem áudio, sem problema */ }
}
