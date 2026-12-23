// Centipede.chain: a parede da pessoa é uma corrente. Cada lição concluída vira uma peça cuja impressão digital é
// calculada com o nome da lição e a impressão da peça anterior: o mesmo truque que o jogo ensina no Mundo 03.
import { digital } from './logica.js';
const cache = new Map();
export function impressaoDe(C, id) {
  if (!cache.size) { let ant = '0000'; for (const x of C.ordem) { ant = digital(`${x}|${ant}`); cache.set(x, ant); } }
  return cache.get(id) || '0000';
}
export const marcasDe = (C, feita) => C.ordem.filter(feita).map(id => impressaoDe(C, id));
