// Apoio dos testes de navegador: lê o conteúdo, monta estados salvos e resolve cada exercício com as respostas do próprio conteúdo.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { digital, textoBloco } from '../js/jogo/logica.js';
import { avaliarParecer } from '../js/jogo/bancadas.js';

export const { chromium, devices } = createRequire(import.meta.url)('playwright');
const ler = c => JSON.parse(readFileSync(new URL(`../conteudo/${c}`, import.meta.url), 'utf8'));
export const MUNDOS = ler('mundos.json').mundos;
export const DEF = Object.fromEntries(ler('licoes.json').map(l => [l.id, l]));
export const IDS = MUNDOS.flatMap(m => [...m.licoes, m.desafio]);
export const EX = Object.fromEntries(IDS.flatMap(id => DEF[id].exercicios.map(e => [e.id, e])));
export const CHAVE = 'centipede-chain:v1';
export const base = arg => (arg || 'http://localhost:8765/').replace(/\/?$/, '/');

// Progresso com as lições antes de "ate" concluídas e a lição "id" aberta no passo "passo"
export function estado({ ate = 0, id = null, passo = 0, xp = 0, ajustes = {} } = {}) {
  const licoes = {};
  IDS.slice(0, ate).forEach(i => { licoes[i] = { concluida: true, concluidaEm: Date.now() - 3 * 864e5, passo: 0 }; });
  if (id) licoes[id] = { ...(licoes[id] || {}), concluida: !!licoes[id]?.concluida, passo };
  const hoje = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  return { v: 1, ajustes: { idioma: 'pt', sons: false, metricas: false, ...ajustes }, licoes, xp, dias: [hoje - 1, hoje], meta: { porSemana: 3 }, revisao: {}, revisoes: [],
    previsoes: [{ id: 'x', conf: 3, certa: false }], diagnostico: null, antesVisto: true };
}
export async function abrir(p, BASE, hash, st = null, lang = 'pt') {
  await p.goto(`${BASE}404.html`);
  await p.evaluate(([k, s]) => { localStorage.clear(); if (s) localStorage.setItem(k, JSON.stringify(s)); }, [CHAVE, st]);
  await p.goto(`${BASE}?lang=${lang}${hash}`);
  await p.waitForSelector('#app > *:not(.carregando)');
}
// Todos os lugares em que um tipo de bancada (com o modo) aparece pela primeira vez
export function tiposDeBancada() {
  const vistos = new Map();
  IDS.forEach((id, k) => DEF[id].exercicios.forEach((ex, j) => {
    if (ex.tipo !== 'bancada') return;
    const nome = [ex.bancada.tipo, ex.bancada.modo].filter(Boolean).join(' ');
    if (!vistos.has(nome)) vistos.set(nome, { nome, ate: k, id, passo: (DEF[id].cartoes || []).length + j, ex });
  }));
  return [...vistos.values()];
}
export function achar(teste) {
  for (const [k, id] of IDS.entries()) {
    const j = DEF[id].exercicios.findIndex(teste);
    if (j >= 0) return { ate: k, id, passo: (DEF[id].cartoes || []).length + j, ex: DEF[id].exercicios[j] };
  }
  throw new Error('exercício não encontrado');
}

const subconjuntos = (v, max) => v.reduce((a, x) => [...a, ...a.filter(s => s.length < max).map(s => [...s, x])], [[]]);
function melhorParecer(d) {
  let combos = [{}];
  for (const p of d.partes) combos = combos.flatMap(c => subconjuntos(p.opcoes.map(o => o.id), p.varias || 1).filter(s => s.length).map(s => ({ ...c, [p.id]: s })));
  return combos.find(c => avaliarParecer(d, c).passou);
}
export const pareceresAprovados = d => {
  const ok = new Set();
  let combos = [{}];
  for (const p of d.partes) combos = combos.flatMap(c => subconjuntos(p.opcoes.map(o => o.id), p.varias || 1).filter(s => s.length).map(s => ({ ...c, [p.id]: s })));
  combos.forEach(c => { if (avaliarParecer(d, c).passou) ok.add(c[d.partes[0].id][0]); });
  return ok;
};
function recados(d) {
  const viz = i => d.ligacoes.filter(l => l.includes(i)).map(([a, b]) => (a === i ? b : a));
  const busca = (sabe, falou) => {
    if (sabe.size === d.nos.length) return falou;
    if (falou.length >= d.limite) return null;
    for (const i of sabe) {
      if (!viz(i).some(v => !sabe.has(v))) continue;
      const r = busca(new Set([...sabe, ...viz(i)]), [...falou, i]);
      if (r) return r;
    }
    return null;
  };
  return busca(new Set([d.inicio]), []);
}

// Resolve a bancada que está na tela
export async function resolverBancada(p, d) {
  const a = p.locator('.bancada').last();
  const bt = (nome, raiz = a) => raiz.getByRole('button', { name: nome });
  const chave = [d.tipo, d.modo].filter(Boolean).join(' ');
  const plano = t => t.pt.replace(/\*\*/g, '');
  const S = {
    async classificar() {
      for (const [i, it] of d.itens.entries()) await a.locator('.cl-item').nth(i).locator(`input[value="${it.certa}"]`).check();
      await bt('Conferir').click();
    },
    async ordenar() {
      const certos = d.cartoes.map(c => plano(c.texto));
      for (let pos = 0; pos < certos.length; pos++) for (let g = 0; g < 12; g++) {
        const at = (await a.locator('.cartao-txt').allInnerTexts()).map(x => x.trim());
        if (at[pos] === certos[pos]) break;
        await a.locator('.cartao-inst').nth(at.findIndex((t, k) => k > pos && t === certos[pos])).locator('.mover').first().click();
      }
      await bt('Conferir a ordem').click();
      await p.waitForTimeout(260 * certos.length + 200);
    },
    async 'impressao mudar'() {
      const c = a.locator('textarea'), t = d.texto.pt;
      await c.fill(`${t}!`); await c.fill(`${t} ${'a'.repeat(90)}`); await c.fill(t);
    },
    async 'impressao achar'() {
      for (let i = 0; i < d.docs.length; i++) await a.locator('.doc').nth(i).getByRole('button', { name: 'Tirar a impressão' }).click();
      await a.locator('.doc').nth(d.alvo).getByRole('button', { name: 'É este' }).click();
    },
    async 'impressao tentar'() { for (let g = 0; g < 45 && await bt(/Tentar 25/).isEnabled(); g++) await bt(/Tentar 25/).click(); },
    async 'corrente montar'() {
      let fim = '0000';
      for (const [i, b] of d.blocos.entries()) {
        await a.locator('.soltos .bloco', { hasText: `Anterior ${fim}` }).getByRole('button').click();
        fim = digital(textoBloco(i + 1, b.pt, fim));
      }
    },
    async 'corrente conferir'() {
      const b = a.locator('.bloco').nth(d.adulterado);
      await b.getByRole('button', { name: 'Refazer a conta' }).click(); await b.getByRole('button', { name: 'Foi este' }).click();
    },
    async 'corrente adulterar'() { const r = a.locator('.troca-texto input'); await r.nth(1).check(); await r.nth(0).check(); },
    async 'corrente refazer'() {
      await a.locator('.troca-texto input').nth(1).check();
      for (let g = 0; g < 9 && await bt(/^Refazer a impressão/).count(); g++) await bt(/^Refazer a impressão/).first().click();
      await bt(/Comparar com as outras/).click();
    },
    async 'casas divergente'() { await a.locator('.casinha').nth(d.diferente.casa).click(); await bt('A cópia diferente é esta').click(); },
    async 'casas quedas'() {
      await a.locator('.casinha').first().click();
      await a.locator('.escolha-linha input').nth(1).check();
      for (let i = 0; i < d.casas - 1; i++) await a.locator('.casinha').nth(i).click();
    },
    async 'casas propagar'() { for (const i of recados(d)) await a.locator('.casinha').nth(i).click(); },
    async 'consenso votos'() {
      for (const r of d.rodadas) {
        const v = ['A', 'B'].find(x => r.votos.filter(y => y === x).length >= d.quorum);
        await bt(v ? `Vale a versão ${v}` : 'Ninguém decidiu').click();
      }
    },
    async 'consenso falhas'() { for (let i = 0; i < d.casas - d.quorum; i++) await a.locator('.casinha').nth(i).click(); await bt(/máximo de falhas/).click(); },
    async 'prova trabalho'() { for (let g = 0; g < 90 && await bt(/seguidos/).isEnabled(); g++) await bt(/seguidos/).click(); await bt(/confira como uma vizinha/).click(); },
    async 'prova sorteio'() { await bt('Sortear uma vez').click(); await bt(/50 vezes/).click(); await bt(/50 vezes/).click(); },
    async selo() {
      for (const [i, x] of d.pedidos.entries()) {
        const li = a.locator('.pedido').nth(i), vale = !x.outraChave && (!x.original || x.original.pt === x.texto.pt);
        await li.getByRole('button', { name: /Conferir com a chave/ }).click(); await li.getByRole('button', { name: vale ? 'Aceitar' : 'Recusar' }).click();
      }
    },
    async custodia() {
      for (const [k, c] of d.casos.entries()) {
        const bom = d.arranjos.find(x => c.precisa.every(e => x.aguenta.includes(e)) && !(c.evita || []).includes(x.id));
        await a.locator(`input[value="${bom.id}"]`).check(); await bt('Testar este arranjo').click();
        if (k < d.casos.length - 1) await bt('Próximo caso').click();
      }
    },
    async 'contrato regra'() {
      const tr = d.travas || [];
      const bate = (lim, t) => d.casos.every(c => (c.valor >= lim && !t.some(x => (c.marcas || []).includes(x))) === c.esperado);
      for (const lim of d.limites) for (const t of subconjuntos(tr.map(x => x.id), 9)) {
        if (!bate(lim, t)) continue;
        await a.locator(`input[type=radio][value="${lim}"]`).check();
        for (const x of t) await a.locator(`input[value="${x}"]`).check();
        await bt('Testar a regra').click();
        return;
      }
    },
    async 'contrato oraculo'() { await a.locator('input[value="mediana"]').check(); await bt('Testar a regra').click(); },
    async arvore() {
      for (const [k, c] of d.casos.entries()) {
        for (let no = d.raiz; !d.nos[no].fim; no = c.respostas[no].certa ? d.nos[no].sim : d.nos[no].nao) await bt(c.respostas[no].certa ? 'Sim' : 'Não').click();
        if (k < d.casos.length - 1) await bt('Próximo caso').click();
      }
    },
    async parecer() {
      const c = melhorParecer(d);
      for (const x of d.partes) { for (const id of c[x.id]) await a.locator(`.parecer-parte input[value="${id}"]`).check(); await bt('Escrever no parecer').click(); }
      await bt('Entregar o parecer').click();
    },
  };
  const f = S[chave] || S[d.tipo];
  if (!f) throw new Error(`sem solucionador para ${chave}`);
  await f();
}
export async function passarPrevisao(p, ex, certa = true) {
  if (!ex.previsao) return;
  await p.locator('.pv-op input').nth(certa ? ex.previsao.certa : 0).check();
  await p.locator('.pv-conf input').nth(1).check();
  await p.locator('.foco-btn').click();
  await p.waitForSelector('.bancada');
}
export async function responder(p, ex) {
  if (ex.tipo === 'escolha') { await p.locator('.opcao').nth(ex.opcoes.findIndex(o => o.ok)).click(); await p.locator('.foco-btn').click(); }
  else if (ex.tipo === 'numero') { await p.locator('.campo-num').fill(String(ex.valor).replace('.', ',')); await p.locator('.foco-btn').click(); }
  else { await passarPrevisao(p, ex); await resolverBancada(p, ex.bancada); await p.waitForTimeout(120); }
}
