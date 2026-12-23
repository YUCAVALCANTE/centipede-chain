// Auditoria automática de acessibilidade do Centipede.chain com axe-core (WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas), no
// computador, no iPhone 13 e em 320 px, em todas as telas: início, parede, ajustes, conta, cartão, escolha, número, pistas,
// "Revisar conceito", todos os tipos de bancada (antes e depois de resolver), fim de lição, revisão, caderno, coleção,
// diagnóstico, certificado, ementa, página de aula e 404. Confere também a rolagem horizontal e os alvos de toque: 24 px
// no computador (WCAG 2.5.8) e 44 px nos controles do jogo no celular. Não substitui teste com pessoas.
// Uso: node testes/acessibilidade.mjs http://localhost:8765/ [computador|celular|320] [telas|bancadas]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { chromium, devices, IDS, DEF, base, estado, abrir, achar, tiposDeBancada, passarPrevisao, resolverBancada, responder } from './apoio.mjs';

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const BASE = base(process.argv[2]), SO = process.argv[4];
const MODOS = { computador: { viewport: { width: 1280, height: 900 } }, celular: devices['iPhone 13'], 320: { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true } };
let problemas = 0;

async function modo(nome, b) {
  const minimo = nome === 'computador' ? 24 : 44, saida = [`== ${nome}`];
  const pagina = async () => {
    const p = await (await b.newContext({ ...MODOS[nome], locale: 'pt-BR', bypassCSP: true, reducedMotion: 'reduce' })).newPage(); // o axe entra como script injetado
    p.setDefaultTimeout(8000);
    // a 404 usa endereços absolutos, porque o GitHub Pages a mostra em qualquer caminho
    await p.route('**/centipede-chain/**', async r => r.fulfill({ response: await r.fetch({ url: r.request().url().replace('/centipede-chain/', '/') }) }));
    return p;
  };
  async function auditar(p, tela, alvo = minimo) {
    await p.waitForTimeout(150);
    if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
    // O rodapé da lição acompanha a tela e cobre o que ainda vai rolar; o tamanho dos alvos é medido com ele no lugar.
    await p.addStyleTag({ content: '.foco-rodape{position:relative!important}' });
    const v = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }))
      .violations.map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map(n => `${n.target.join(' ')} ${(n.any[0]?.message || '').slice(0, 150)}`).join(' | ')}`));
    const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const pequenos = await p.evaluate(min => [...document.querySelectorAll('button,a,summary,select,input:not([type=radio]):not([type=checkbox]),label:has(input)')].filter(e => {
      const r = e.getBoundingClientRect(), st = getComputedStyle(e);
      if (st.visibility === 'hidden' || !r.width || e.closest('[hidden],.visualmente-oculto,.pular')) return false;
      const noTexto = e.closest('p, dd, li, td, nav.trilha') && e.tagName === 'A' && st.display.startsWith('inline'); // link em texto é exceção
      return Math.round(Math.min(r.width, r.height)) < (noTexto ? 0 : min);
    }).map(e => { const r = e.getBoundingClientRect(); return `${(e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30)} (${Math.round(r.width)}×${Math.round(r.height)})`; }), alvo);
    const erros = [...v, ...(sobra > 0 ? [`rolagem horizontal de ${sobra}px`] : []), ...pequenos.map(x => `alvo menor que ${alvo}px: ${x}`)];
    problemas += erros.length;
    saida.push(`${erros.length ? '✗' : '✓'} ${tela}`, ...erros.map(e => `    ${e}`));
  }

  async function telas() {
    const p = await pagina(), ir = (h, s, l) => abrir(p, BASE, h, s, l);
    await ir('#/'); await auditar(p, 'início (primeira visita)');
    await ir('#/', estado({ ate: 7, xp: 180 })); await auditar(p, 'início com progresso e parede');
    await ir('#/', estado({ ate: 7, xp: 180 }), 'en'); await auditar(p, 'início em inglês');
    await p.locator('.controles .botao-icone[aria-label="Settings"]').click(); await auditar(p, 'ajustes'); await p.keyboard.press('Escape');
    await p.locator('.conta-btn').first().click(); await auditar(p, 'janela de entrar'); await p.keyboard.press('Escape');
    await ir(`#/licao/${IDS[0]}`, estado()); await auditar(p, 'cartão da ideia');
    const esc = achar(e => e.tipo === 'escolha');
    await ir(`#/licao/${esc.id}`, estado(esc));
    await p.locator('.opcao').nth(esc.ex.opcoes.findIndex(o => !o.ok)).click(); await auditar(p, 'escolha marcada');
    await p.locator('.foco-btn').click(); await auditar(p, 'retorno de resposta errada');
    const num = achar(e => e.tipo === 'numero');
    await ir(`#/licao/${num.id}`, estado(num));
    for (let i = 0; i < 2; i++) await p.getByRole('button', { name: /Ver pista/ }).click();
    await auditar(p, 'número com pistas abertas');
    await p.getByRole('button', { name: 'Revisar conceito' }).click(); await auditar(p, 'janela "Revisar conceito"');
    const ult = IDS.find(id => DEF[id].exercicios.at(-1).tipo !== 'bancada'), dU = DEF[ult];
    await ir(`#/licao/${ult}`, estado({ ate: IDS.indexOf(ult), id: ult, passo: (dU.cartoes || []).length + dU.exercicios.length - 1 }));
    await responder(p, dU.exercicios.at(-1)); await auditar(p, 'retorno de resposta certa');
    await p.locator('.foco-btn').click(); await p.waitForSelector('.fim-licao'); await auditar(p, 'fim de lição');
    for (const [h, s, n] of [['revisao', 10, 'revisão'], ['revisao', 0, 'revisão vazia'], ['caderno', 10, 'caderno'], ['caderno', 0, 'caderno vazio'], ['colecao', 10, 'coleção'], ['diagnostico', 0, 'diagnóstico'], ['diagnostico/03', 0, 'diagnóstico: pergunta'], ['certificado', 5, 'certificado incompleto'], ['certificado', 50, 'certificado']]) {
      await ir(`#/${h}`, estado({ ate: s })); await auditar(p, n);
    }
    await p.goto(`${BASE}ementa/?lang=pt`); await p.waitForTimeout(300); await auditar(p, 'ementa', 24);
    await p.goto(`${BASE}aulas/${DEF[IDS[1]].seo.slug}/`); await auditar(p, 'página de aula', 24);
    await p.goto(`${BASE}404.html`); await auditar(p, 'página 404', 24);
    await p.context().close();
  }
  // WCAG 2.4.11: andando com Tab, o controle em foco nunca fica todo atrás do rodapé fixo
  async function teclado() {
    const p = await pagina(), t = tiposDeBancada().find(x => x.nome === 'classificar');
    await abrir(p, BASE, `#/licao/${t.id}`, estado(t));
    if (t.ex.previsao) await passarPrevisao(p, t.ex);
    const cobertos = [];
    for (let i = 0; i < 30; i++) {
      await p.keyboard.press('Tab');
      const r = await p.evaluate(() => {
        const e = document.activeElement, rod = document.querySelector('.foco-rodape'), a = e.getBoundingClientRect(), b = rod.getBoundingClientRect();
        return e === document.body || rod.contains(e) || a.top < b.top && a.bottom > 0 ? null : (e.textContent || e.value || e.tagName).slice(0, 40);
      });
      if (r) cobertos.push(r);
    }
    problemas += cobertos.length;
    saida.push(`${cobertos.length ? '✗' : '✓'} teclado: foco sempre à vista`, ...cobertos.map(x => `    coberto pelo rodapé: ${x}`));
    await p.context().close();
  }
  async function bancadas(resto) {
    const p = await pagina();
    for (const [k, t] of tiposDeBancada().entries()) {
      if (k % 3 !== resto) continue;
      await abrir(p, BASE, `#/licao/${t.id}`, estado(t));
      if (t.ex.previsao) { await auditar(p, `bancada ${t.nome}: previsão`); await passarPrevisao(p, t.ex); }
      await auditar(p, `bancada ${t.nome}`);
      await resolverBancada(p, t.ex.bancada); await auditar(p, `bancada ${t.nome}: resolvida`);
    }
    await p.context().close();
  }
  await Promise.all([...(SO !== 'bancadas' ? [telas().then(teclado)] : []), ...(SO !== 'telas' ? [bancadas(0), bancadas(1), bancadas(2)] : [])]);
  console.log(saida.join('\n'));
}

const b = await chromium.launch();
for (const m of process.argv[3] ? [process.argv[3]] : Object.keys(MODOS)) await modo(m, b);
await b.close();
console.log(problemas ? `\n${problemas} problema(s) de acessibilidade` : '\nNenhum problema de acessibilidade encontrado.');
process.exit(problemas ? 1 : 0);
