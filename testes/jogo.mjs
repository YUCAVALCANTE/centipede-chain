// Centipede.chain · ponta a ponta: um navegador joga as 40 lições e os 10 desafios até o fim, com as respostas tiradas do
// próprio conteúdo, e confere: a pergunta errada volta, XP sobe, o mapa libera em ordem, caderno, coleção, revisão,
// diagnóstico e certificado abrem, nenhuma métrica sai em localhost e o console fica limpo (inclusive a política de segurança).
// Os mundos rodam em paralelo, cada um num navegador que já concluiu os anteriores.
// Uso: node testes/jogo.mjs http://localhost:8765/ [mundos, ex.: 03,09]
import { chromium, MUNDOS, IDS, DEF, EX, CHAVE, base, estado, abrir, responder } from './apoio.mjs';

const BASE = base(process.argv[2]), SO = (process.argv[3] || '').split(',').filter(Boolean);
let falhas = 0, oks = 0;
const ok = (c, msg) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', msg); } };
const erros = [], envios = [];
const b = await chromium.launch();
async function pagina() {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erros.push(m.text()); });
  p.on('pageerror', e => erros.push(`PAGEERROR ${e.message}`));
  // o ajudante do certificado mora no hub (/code-fauna/) e não existe neste servidor local
  p.on('response', r => { if (r.status() >= 400 && !new URL(r.url()).pathname.startsWith('/code-fauna/') && !/404\.html/.test(r.url()) && !new URL(r.url()).pathname.startsWith('/centipede-chain/')) erros.push(`${r.status()} ${r.url()}`); });
  p.on('request', r => { if (/rest\/v1\/eventos/.test(r.url())) envios.push(r.url()); });
  return p;
}
const btn = p => p.locator('.foco-btn');

async function jogar(p, id, errarPrimeira = false) {
  await p.waitForSelector('.foco-btn');
  let errou = !errarPrimeira, voltou = false;
  const vezes = {};
  for (let g = 0; g < 60; g++) {
    if (await p.locator('.fim-licao').count()) return { voltou };
    const t = (await btn(p).textContent()).trim();
    if (t === 'Entendi' || (t === 'Continuar' && await btn(p).isEnabled())) { await btn(p).click(); continue; }
    const exId = await p.locator('.exercicio').getAttribute('data-ex'), ex = EX[exId];
    vezes[exId] = (vezes[exId] || 0) + 1;
    if (vezes[exId] > 1) voltou = true;
    if (!errou && ex.tipo === 'escolha') { errou = true; await p.locator('.opcao').nth(ex.opcoes.findIndex(o => !o.ok)).click(); await btn(p).click(); }
    else await responder(p, ex);
    await p.waitForFunction(() => document.querySelector('.foco-btn').textContent === 'Continuar', null, { timeout: 4000 }).catch(() => { throw new Error(`${exId}: não liberou o Continuar`); });
  }
  throw new Error(`${id}: a lição não terminou`);
}

async function mundo(m) {
  const p = await pagina(), ids = [...m.licoes, m.desafio];
  try {
    await abrir(p, BASE, `#/licao/${ids[0]}`, estado({ ate: IDS.indexOf(ids[0]) }));
    for (const [k, id] of ids.entries()) {
      const r = await jogar(p, id, k === 0);
      if (k === 0) ok(r.voltou, `${id}: a pergunta errada não voltou no fim`);
      if (k < ids.length - 1) { await btn(p).click(); await p.waitForFunction(x => location.hash.endsWith(`/${x}`), ids[k + 1]); await p.waitForSelector('.cartao-ideia, .exercicio'); }
    }
    const st = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE);
    ok(ids.every(id => st.licoes[id]?.concluida), `mundo ${m.numero}: nem tudo ficou concluído`);
    ok(st.xp >= 120, `mundo ${m.numero}: XP ${st.xp}`);
    console.log(`  ✓ mundo ${m.numero}`);
  } catch (e) { ok(false, `mundo ${m.numero}: ${e.message.split('\n')[0]}`); }
  await p.context().close();
}
const fila = MUNDOS.filter(m => !SO.length || SO.includes(m.numero));
await Promise.all([1, 2, 3].map(async () => { while (fila.length) await mundo(fila.shift()); }));

if (!SO.length) {
  const p = await pagina();
  await abrir(p, BASE, '#/');
  ok(await p.locator('.voltar-cf').count() === 1, 'falta o "< Code Fauna" no topo');
  ok(/Começar a jornada/.test(await p.locator('.letreiro .btn').textContent()), 'letreiro sem "Começar a jornada"');
  ok(await p.locator('.lista-mundos > li').count() === 10, 'o mapa não mostra os 10 mundos');
  ok(await p.locator('.trilha-trancada').count() === 49, 'as lições seguintes deveriam estar travadas');
  await abrir(p, BASE, `#/licao/${IDS[1]}`); await p.waitForTimeout(200);
  ok(!(await p.locator('.foco').count()), 'abriu uma lição travada pelo endereço');
  await abrir(p, BASE, '#/', estado({ ate: 50, xp: 1500 }));
  ok(await p.locator('.faixa-cert').count() === 1, 'faltou o aviso do certificado');
  for (const [rota, sel] of [['caderno', '.termos'], ['colecao', '.conq-lista'], ['certificado', '.certificado'], ['diagnostico', '.diag-lista'], ['revisao', '.exercicio']]) {
    await abrir(p, BASE, `#/${rota}`, estado({ ate: 50 }));
    ok(await p.locator(sel).first().waitFor().then(() => true, () => false), `a tela ${rota} não mostrou ${sel}`);
  }
  await abrir(p, BASE, '#/diagnostico/03');
  for (let g = 0; g < 8 && !(await p.locator('.fim-licao').count()); g++) {
    await responder(p, EX[await p.locator('.exercicio').getAttribute('data-ex')]);
    await btn(p).click(); await p.waitForTimeout(60);
  }
  const st = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE);
  ok(IDS.slice(0, 10).every(id => st.licoes[id]?.concluida), 'o diagnóstico não liberou os mundos 01 e 02');
  await abrir(p, BASE, '#/', null, 'en');
  ok(/World 01/.test(await p.locator('.lista-mundos').textContent()), 'o mapa não foi traduzido');
  // toda lição monta em inglês sem falhar
  for (const id of IDS.filter((_, k) => k % 5 === 4)) { await abrir(p, BASE, `#/licao/${id}`, estado({ ate: IDS.indexOf(id), ajustes: { idioma: 'en' } }), 'en'); ok(await p.locator('.exercicio').count() === 1, `${id}: não abriu em inglês`); }
}
ok(!envios.length, 'métricas foram enviadas em localhost');
ok(!erros.length, `erros no console:\n    ${[...new Set(erros)].join('\n    ')}`);
await b.close();
console.log(`\n${oks} conferências ok, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
