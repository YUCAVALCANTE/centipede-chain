"""A vila em dez lugares: atos, mundos, títulos e a ordem das 50 atividades (fonte também da ementa)."""

ATOS = [
    (("Registrar", "Record"), ("Um livro que ninguém apaga: registro, impressão digital e blocos.", "A book nobody erases: ledger, fingerprint and blocks."), ["01", "02", "03"]),
    (("Concordar", "Agree"), ("Muitas cópias e uma versão só: rede e consenso.", "Many copies, one version: network and consensus."), ["04", "05"]),
    (("Possuir", "Own"), ("Chaves, moedas e contratos: quem pode mexer no quê.", "Keys, coins and contracts: who may touch what."), ["06", "07", "08"]),
    (("Julgar", "Judge"), ("Casos reais, com data e fonte, e o parecer final.", "Real cases, dated and sourced, and the final verdict."), ["09", "10"]),
]

# numero: (nome, lugar, titulo, competencia, abertura)
MUNDOS = {
    "01": ("Ledger", ("Casa do Livro", "The Book House"), ("O livro da vila", "The village book"),
           ("Explicar o que é um livro de registros, quem escreve nele e quando um dono só vira problema.", "Explain what a ledger is, who writes in it and when having a single owner becomes a problem."),
           ("Toda vila tem um livro: quem pagou, quem deve, de quem é o quê. A primeira pergunta é simples: quem segura a caneta?", "Every village has a book: who paid, who owes, what belongs to whom. The first question is simple: who holds the pen?")),
    "02": ("Fingerprint", ("Olaria", "The Tile Works"), ("A marca de cada peça", "The mark on each tile"),
           ("Usar a impressão digital (hash) para perceber mudanças e dizer o que ela não prova.", "Use a digital fingerprint (hash) to notice changes, and say what it does not prove."),
           ("Do forno da olaria, cada peça sai com um desenho só dela. Mude um risco no texto e o desenho é outro.", "Every tile leaves the kiln with a pattern of its own. Change one stroke in the text and the pattern is a different one.")),
    "03": ("Blocks", ("Aqueduto", "The Aqueduct"), ("Um arco apoiado no outro", "Each arch leans on the last"),
           ("Montar uma corrente de blocos, achar a adulteração e explicar por que só encadear não basta.", "Build a chain of blocks, find the tampering and explain why chaining alone is not enough."),
           ("No aqueduto, cada arco se apoia no anterior. Tire uma pedra do meio e a água para ali, à vista de todos.", "In the aqueduct every arch leans on the one before. Pull a stone from the middle and the water stops right there, in plain sight.")),
    "04": ("Copies", ("Rua das Casas", "House Row"), ("Cada casa com o seu livro", "A book in every house"),
           ("Comparar uma cópia central com muitas cópias: o que se ganha em resistência e o que se paga por isso.", "Compare one central copy with many copies: what you gain in resilience and what you pay for it."),
           ("E se cada casa guardasse o livro inteiro? Se uma pega fogo, as outras contam a história. Mas alguém precisa levar as novidades.", "What if every house kept the whole book? If one burns down, the others tell the story. But somebody has to carry the news.")),
    "05": ("Agreement", ("Praça do Coreto", "Bandstand Square"), ("A praça decide", "The square decides"),
           ("Explicar para que serve o consenso, quantas casas falhas cada regra aguenta e quanto custa cada mecanismo.", "Explain what consensus is for, how many faulty houses each rule can take and what each mechanism costs."),
           ("Duas casas anotaram coisas diferentes. Sem chefe para decidir, a praça precisa de uma regra que valha para todos.", "Two houses wrote different things. With no boss to decide, the square needs one rule that works for everyone.")),
    "06": ("Keys", ("Portão do Chaveiro", "The Locksmith's Gate"), ("Quem tem a chave", "Whoever holds the key"),
           ("Conferir uma assinatura digital, escolher como guardar uma chave e reconhecer pedidos perigosos.", "Check a digital signature, choose how to keep a key and recognise dangerous requests."),
           ("Na rede não há balcão para pedir a segunda via. Quem tem a chave assina; quem perde a chave fica do lado de fora.", "There is no counter on the network to ask for a replacement. Whoever holds the key signs; whoever loses it stays outside.")),
    "07": ("Coins", ("Feira", "The Market"), ("Fichas, moedas e promessas", "Tokens, coins and promises"),
           ("Distinguir tipos de token, acompanhar uma transferência e reconhecer risco e golpe.", "Tell token types apart, follow a transfer and recognise risk and scams."),
           ("Na feira há moeda, ficha de caixote e papel com carimbo. Parecem iguais na mão. O que cada um vale depende de quem promete.", "At the market there are coins, crate tokens and stamped papers. They feel alike in the hand. What each is worth depends on who made the promise.")),
    "08": ("Contracts", ("Moinho", "The Mill"), ("A regra que gira sozinha", "The rule that turns by itself"),
           ("Ler uma regra automática, testar exceções e explicar o que acontece quando o dado de fora está errado.", "Read an automatic rule, test its exceptions and explain what happens when the outside data is wrong."),
           ("O moinho não pensa: se a água sobe, a roda gira. Um contrato inteligente é assim, para o bem e para o mal.", "The mill doesn't think: if the water rises, the wheel turns. A smart contract is like that, for better and for worse.")),
    "09": ("Cases", ("Porto", "The Harbour"), ("Notícias de longe", "News from afar"),
           ("Analisar casos reais do Brasil e do mundo com data, fonte e resultado, sem propaganda.", "Analyse real cases from Brazil and abroad with date, source and outcome, without the hype."),
           ("Os navios trazem notícias: projetos que deram certo, que mudaram de rumo e que afundaram. Cada um chega com data e fonte.", "The ships bring news: projects that worked, that changed course and that sank. Each arrives with a date and a source.")),
    "10": ("Verdict", ("Casa da Câmara", "The Council House"), ("O veredito da vila", "The village verdict"),
           ("Recomendar usar ou não usar blockchain num caso, com alternativas, riscos e justificativa.", "Recommend using or not using blockchain in a case, with alternatives, risks and reasons."),
           ("No alto da escadaria a pergunta muda. Não é mais “como funciona?”, e sim “esta vila precisa mesmo disto?”.", "At the top of the stairs the question changes. It is no longer “how does it work?” but “does this village really need it?”.")),
}
