// Centipede.chain: progresso e ajustes no localStorage, com versão. Junta o progresso local com o da conta.
// Cada lição fica em dados.licoes[id] = { concluida, concluidaEm, semErro, pistas, passo }: é a chave que o certificado confere.
const CHAVE = 'centipede-chain:v1';
const VERSAO = 1;

const novo = () => ({
  v: VERSAO,
  ajustes: { idioma: null, textoMaior: false, contraste: false, animacoes: null, sons: true, metricas: true },
  licoes: {}, xp: 0, dias: [], meta: { porSemana: 0 }, revisao: {}, revisoes: [], previsoes: [], diagnostico: null, antesVisto: false,
});

let E = novo(), disponivel = true, aoSalvar = () => {};
export function quandoSalvar(fn) { aoSalvar = fn; }

// ---------- o progresso não se perde por causa de outra aba, de outro aparelho ou de outra pessoa ----------
// O que vem do aparelho ou da conta pode estar estragado por dentro: cada campo volta ao tipo certo em vez de travar o jogo.
const GAVETAS = ['licoes']; // onde ficam as fichas do que a pessoa fez
const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const fichas = o => Object.fromEntries(Object.entries(objeto(o)).filter(([, f]) => f && typeof f === 'object'));
function arrumar(j) {
  const n = novo(), r = { ...n, ...j, ajustes: { ...n.ajustes, ...objeto(j.ajustes) } };
  for (const [k, p] of Object.entries(n)) {
    if (Array.isArray(p)) r[k] = Array.isArray(r[k]) ? r[k] : [];
    else if (p && typeof p === 'object') r[k] = objeto(r[k]);
    else if (typeof p === 'number') r[k] = Number(r[k]) || 0;
  }
  for (const g of [...GAVETAS, 'revisao']) r[g] = fichas(r[g]);
  r.dias = r.dias.filter(Number.isFinite);
  return r;
}

// Duas abas gravam no mesmo lugar: antes de gravar, o que a outra aba escreveu é lido e juntado.
let gravado = null, aoVirDeFora = () => {};
export function quandoVierDeFora(fn) { aoVirDeFora = fn; }
function doAparelho() {
  const bruto = localStorage.getItem(CHAVE);
  if (!bruto || bruto === gravado) return null;
  gravado = bruto;
  try { const j = JSON.parse(bruto); return j && j.v === VERSAO ? arrumar(j) : null; } catch { return null; }
}
function juntarAparelho(ajustes) {
  const d = doAparelho();
  if (!d) return false;
  if ((d.limpo || 0) > (E.limpo || 0)) { const aj = E.ajustes; E = d; if (!ajustes) E.ajustes = aj; return true; } // a outra aba apagou tudo
  if ((d.limpo || 0) < (E.limpo || 0)) return false; // quem apagou foi esta aba
  juntar(d);
  E.zero = Math.max(E.zero || 0, d.zero || 0);
  for (const k of Object.keys(d)) E[k] ??= d[k];
  if (ajustes) E.ajustes = d.ajustes;
  return true;
}

export function carregar() {
  try { const d = doAparelho(); if (d) E = d; } catch { disponivel = false; }
  globalThis.addEventListener?.('storage', ev => { if (ev.key !== CHAVE || !ev.newValue) return; try { if (juntarAparelho(true)) aoVirDeFora(); } catch { /* sem armazenamento */ } });
  return E;
}

function gravar() {
  try { juntarAparelho(); const x = JSON.stringify(E); localStorage.setItem(CHAVE, x); gravado = x; disponivel = true; } catch { disponivel = false; globalThis.dispatchEvent?.(new Event('sem-guardar')); }
}
export function salvar() { gravar(); aoSalvar(); }
export const armazenamentoOk = () => disponivel;
export const estado = () => E;

// Dia local (número de dias desde 1970 no fuso da pessoa)
export const hoje = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

// Só o que vai para a nuvem (ajustes ficam no aparelho)
export function progresso() {
  const { licoes, xp, dias, meta, revisao, revisoes, previsoes, diagnostico, antesVisto, zero } = E;
  return { v: VERSAO, licoes, xp, dias, meta, revisao, revisoes, previsoes, diagnostico, antesVisto, ...(zero ? { zero } : {}) };
}

function juntar(nuvem) {
  for (const [id, m] of Object.entries(nuvem.licoes || {})) {
    const l = E.licoes[id];
    if (!l) { E.licoes[id] = m; continue; }
    l.concluida = l.concluida || m.concluida;
    l.semErro = l.semErro || m.semErro;
    l.concluidaEm = Math.min(l.concluidaEm || Infinity, m.concluidaEm || Infinity);
    if (!isFinite(l.concluidaEm)) delete l.concluidaEm;
    juntarPasso(l, m);
  }
  E.xp = Math.max(E.xp || 0, nuvem.xp || 0);
  E.dias = [...new Set([...(nuvem.dias || []), ...E.dias])].sort((a, b) => a - b).slice(-400);
  if ((nuvem.meta?.em || 0) > (E.meta?.em || 0) || (!E.meta?.em && !E.meta?.porSemana && nuvem.meta?.porSemana)) E.meta = nuvem.meta;
  for (const [id, r] of Object.entries(nuvem.revisao || {})) {
    const l = E.revisao[id];
    if (!l || r.t > l.t) E.revisao[id] = r;
  }
  E.revisoes = [...new Set([...(nuvem.revisoes || []), ...(E.revisoes || [])])].sort((a, b) => a - b).slice(-400);
  if ((nuvem.previsoes || []).length > (E.previsoes || []).length) E.previsoes = nuvem.previsoes;
  E.diagnostico = E.diagnostico || nuvem.diagnostico || null;
  E.antesVisto = E.antesVisto || nuvem.antesVisto;
}

// Junta o progresso da conta com o deste aparelho sem perder nada dos dois lados. Só um "apagar" pedido na própria conta,
// mais novo que o outro lado, vale por cima. Grava no aparelho sem pedir outro envio.
export function juntarProgresso(nuvem, dono) {
  if (dono && E.dono && E.dono !== dono) trocarDeDono();
  if (nuvem && nuvem.v === VERSAO) {
    const n = arrumar(nuvem), mesma = !!dono && E.dono === dono, zn = n.zero || 0, zl = E.zero || 0;
    if (mesma && zn > zl) { const { ajustes, limpo } = E, depois = feitasDepois(zn); E = { ...n, ajustes, limpo }; juntar(depois); }
    else juntar(mesma && zl > zn ? feitasDepois(zl, n) : n); // apagado aqui: da conta, só vale o que veio depois
    E.zero = mesma ? Math.max(zn, zl) : zn;
  }
  if (dono) { E.dono = dono; retomarGuardado(dono); }
  gravar();
}
// Aparelho dividido: quem saiu sem conseguir subir deixou o progresso aqui. Se entra outra pessoa, ele não se mistura com o dela:
// fica guardado à parte e volta quando o dono entrar de novo.
const lugarDe = dono => `${CHAVE}:guardado:${dono}`;
function trocarDeDono() {
  try { localStorage.setItem(lugarDe(E.dono), JSON.stringify(progresso())); } catch { /* sem espaço */ }
  E = { ...novo(), ajustes: { ...E.ajustes, nome: '' }, limpo: Math.max(Date.now(), (E.limpo || 0) + 1) };
}
function retomarGuardado(dono) {
  try {
    const g = JSON.parse(localStorage.getItem(lugarDe(dono)) || 'null');
    if (!g) return;
    const n = arrumar(g), z = E.zero || 0;
    juntar(z > (n.zero || 0) ? feitasDepois(z, n) : n); localStorage.removeItem(lugarDe(dono));
  } catch { /* estragado ou sem armazenamento */ }
}
// O progresso foi apagado em outro aparelho. O que é de antes some junto; o que foi feito depois fica.
function feitasDepois(t, de = E) {
  const r = novo();
  for (const g of GAVETAS) for (const [id, m] of Object.entries(de[g] || {})) {
    if (m.concluida && (m.concluidaEm || m.em || 0) > t) { r[g][id] = m; continue; }
    const etapas = Object.fromEntries(Object.entries(objeto(m.etapas)).filter(([, e]) => (e?.em || 0) > t));
    if (Object.keys(etapas).length || (m.passoEm || 0) > t) r[g][id] = { ...m, ...(m.etapas ? { etapas } : {}), concluida: false, concluidaEm: undefined, nota: undefined };
  }
  return r;
}
// O passo em que a pessoa parou: vale o mais recente, para uma missão terminada não voltar ao meio.
function juntarPasso(l, m) {
  const tl = l.passoEm || 0, tm = m.passoEm || 0;
  if (tm > tl) { l.passo = m.passo || 0; l.passoEm = tm; return true; }
  if (tm === tl && (m.passo || 0) > (l.passo || 0)) { l.passo = m.passo; return true; }
  return false;
}

// Esvazia o aparelho. Com dono (quem está na conta), marca também a conta, e o vazio vale por cima do que está lá.
export function limparProgresso(dono) {
  const aj = E.ajustes, agora = Math.max(Date.now(), (E.limpo || 0) + 1);
  E = { ...novo(), ajustes: aj, limpo: agora };
  if (dono) { E.zero = agora; E.dono = dono; }
  salvar();
}

export const licao = id => E.licoes[id] || (E.licoes[id] = { concluida: false, passo: 0, pistas: 0 });
export const concluida = id => !!E.licoes[id]?.concluida;

export function registrarAtividade() {
  const d = hoje();
  if (E.dias[E.dias.length - 1] !== d) E.dias.push(d);
}
export function ganharXP(n) { E.xp = (E.xp || 0) + n; registrarAtividade(); salvar(); }

// Guarda em que passo a pessoa está (para continuar de onde parou)
export function salvarPasso(id, passo) { const f = licao(id); f.passo = passo; f.passoEm = Date.now(); E.ultima = id; salvar(); }
// Conclui uma lição. Devolve true se for a primeira vez (só a primeira dá o XP cheio).
export function concluirLicao(id, { semErro = false, pistas = 0 } = {}) {
  const l = licao(id); const primeira = !l.concluida;
  if (primeira) { l.concluida = true; l.concluidaEm = Date.now(); }
  l.semErro = l.semErro || semErro;
  l.pistas = primeira ? pistas : Math.min(l.pistas ?? pistas, pistas);
  l.passo = 0; l.passoEm = Date.now();
  registrarAtividade();
  salvar();
  return primeira;
}
// O diagnóstico "Já sei um pouco" libera um mundo inteiro: as lições ficam como concluídas, marcadas "pelo diagnóstico".
export function liberarPorDiagnostico(ids, mundo) {
  ids.forEach(id => { const l = licao(id); if (!l.concluida) { l.concluida = true; l.concluidaEm = Date.now(); l.diagnostico = true; } });
  E.diagnostico = { mundo, em: Date.now() };
  registrarAtividade();
  salvar();
}
// Previsão com grau de certeza (1 chute, 2 acho, 3 tenho certeza); só a primeira de cada exercício entra na calibração.
export function registrarPrevisao(exId, conf, certa) {
  if ((E.previsoes || []).some(p => p.id === exId)) return;
  E.previsoes = [...(E.previsoes || []), { id: exId, conf, certa }].slice(-300);
  salvar();
}
export function marcarAntes() { E.antesVisto = true; salvar(); }
export function ajustar(chave, valor) { E.ajustes[chave] = valor; salvar(); }

// ---------- revisão espaçada e meta semanal ----------
// Caixas de Leitner: acertar de primeira empurra a pergunta para a próxima caixa; errar volta para a primeira.
export function responderRevisao(item, acertou) {
  const r = E.revisao[item];
  const b = acertou ? Math.min((r?.b ?? 0) + 1, 5) : 0;
  E.revisao[item] = { b, t: hoje() };
  salvar();
}
export function concluirRevisao() {
  const d = hoje();
  if (!E.revisoes) E.revisoes = [];
  if (!E.revisoes.includes(d)) E.revisoes.push(d);
  registrarAtividade();
  salvar();
}
export function definirMeta(n) { E.meta = { ...(E.meta || {}), porSemana: n, em: Date.now() }; salvar(); }
// Dias com atividade na semana atual (de segunda a domingo). O dia 0 (1/1/1970) foi uma quinta-feira.
export function inicioDaSemana(d = hoje()) { return d - ((d + 3) % 7); }
export function diasNaSemana(d = hoje()) {
  const ini = inicioDaSemana(d);
  return E.dias.filter(x => x >= ini && x <= d).length;
}
// Dias seguidos com atividade, contando hoje ou ontem
export function sequencia(d = hoje()) {
  const set = new Set(E.dias); let n = 0; let x = set.has(d) ? d : d - 1;
  while (set.has(x)) { n++; x--; }
  return n;
}
