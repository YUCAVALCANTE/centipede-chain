// Centipede.chain: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo; L(pt, en) escolhe na hora.
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l) { lang = l === 'en' ? 'en' : 'pt'; document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; }
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Centipede.chain · curso de blockchain grátis, jogando', voltarMapa: 'Voltar ao mapa', ajustes: 'Ajustes', fechar: 'Fechar',
    conferir: 'Conferir', responder: 'Responder', suaResposta: 'Sua resposta', ok: 'Isso!', quase: 'Quase', nao: 'Ainda não',
    numeroInvalido: 'Escreva um número, como 12 ou 1.000.', mundo: 'Mundo {n}', emBreve: 'Em breve',
    certeza: 'Quanta certeza você tem?', certeza1: 'É um chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', sons: 'Sons',
    apagarProgresso: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.',
    erroCarregar: 'Não deu para abrir o jogo. Verifique a conexão e atualize a página.',
  },
  en: {
    titulo: 'Centipede.chain · free blockchain course, by playing', voltarMapa: 'Back to the map', ajustes: 'Settings', fechar: 'Close',
    conferir: 'Check', responder: 'Answer', suaResposta: 'Your answer', ok: 'That\'s it!', quase: 'Almost', nao: 'Not yet',
    numeroInvalido: 'Type a number, such as 12 or 1,000.', mundo: 'World {n}', emBreve: 'Coming soon',
    certeza: 'How sure are you?', certeza1: 'It\'s a guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', sons: 'Sounds',
    apagarProgresso: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.',
    erroCarregar: 'Could not open the game. Check your connection and reload the page.',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
