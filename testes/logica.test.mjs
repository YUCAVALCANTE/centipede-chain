// Regras puras, no Node: a impressão didática igual no jogo e no gerador (JS e Python), números digitados, níveis e o parecer final.
// Uso: node --test testes/logica.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { digital, textoBloco, lerNumero, conferirNumero, nivelPorXP } from '../js/jogo/logica.js';
import { avaliarParecer } from '../js/jogo/bancadas.js';
import { DEF, IDS, EX, pareceresAprovados } from './apoio.mjs';

test('a impressão do jogo é igual à do gerador em Python', () => {
  const textos = ['', 'a', 'ação', 'Maria pagou 3 sacas', '🙂 azulejo', ...Object.values(DEF).flatMap(d => [d.titulo.pt, d.titulo.en]), textoBloco(2, 'x', 'ABCD', 7)];
  const py = execFileSync('python3', ['-c', 'import sys,json\nsys.path.insert(0,"ferramentas")\nfrom digital import digital\nprint(json.dumps([digital(t) for t in json.load(sys.stdin)]))'], { input: JSON.stringify(textos), cwd: new URL('..', import.meta.url) });
  assert.deepEqual(JSON.parse(py), textos.map(digital));
  textos.forEach(t => assert.match(digital(t), /^[0-9A-F]{4}$/));
});
test('mudar um sinal muda a impressão', () => assert.notEqual(digital('3 sacas'), digital('8 sacas')));
test('números digitados em português e em inglês', () => {
  assert.equal(lerNumero('12,5'), 12.5); assert.equal(lerNumero('1.000.000'), 1e6); assert.equal(lerNumero('abc'), null);
  assert.equal(conferirNumero('6', { valor: 5, erros: [{ valor: 6, fb: 'x' }] }).motivo, 'conhecido');
});
test('níveis sobem com o XP', () => { assert.equal(nivelPorXP(0).nivel, 1); assert.equal(nivelPorXP(40).nivel, 2); assert.equal(nivelPorXP(39).nivel, 1); });
test('50 atividades, com três pistas e texto nas duas línguas', () => {
  assert.equal(IDS.length, 50);
  Object.values(EX).forEach(e => { assert.equal(e.pistas.length, 3, e.id); assert.ok(e.pergunta.pt && e.pergunta.en, e.id); assert.ok(e.id.length <= 20 || e.id.split('.')[0].length <= 30, e.id); });
});
test('o parecer final aceita mais de uma recomendação e barra erro grave', () => {
  const d = Object.values(EX).find(e => e.bancada?.tipo === 'parecer').bancada;
  const ok = pareceresAprovados(d);
  assert.ok(ok.has('central') && ok.has('perm') && !ok.has('aberta'), [...ok].join());
  const bom = { rec: ['central'], quem: ['agencia'], guarda: ['leit', 'impr'], risco: ['med', 'acesso'], comp: ['outra'], just: ['aceita'] };
  assert.equal(avaliarParecer(d, bom).total, 100);
  assert.equal(avaliarParecer(d, { ...bom, guarda: ['leit', 'cpf'] }).passou, false);
  assert.equal(avaliarParecer(d, { ...bom, risco: ['zero'] }).passou, false);
  // nota alta não salva parecer sem comparação ou sem motivo ligado ao caso
  const perm = { rec: ['perm'], quem: ['cada'], guarda: ['leit', 'impr'], risco: ['med', 'acesso'], comp: ['outra'], just: ['nenhuma'] };
  assert.equal(avaliarParecer(d, perm).passou, true);
  assert.equal(avaliarParecer(d, { ...perm, comp: ['nada'] }).passou, false);
  assert.ok(avaliarParecer(d, { ...perm, just: ['moderno'] }).total >= d.minimo);
  assert.equal(avaliarParecer(d, { ...perm, just: ['moderno'] }).passou, false);
  assert.equal(avaliarParecer(d, { ...perm, comp: ['nada'], just: ['moderno'] }).passou, false);
});
