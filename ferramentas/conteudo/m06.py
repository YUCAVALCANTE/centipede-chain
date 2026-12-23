"""Mundo 06 · Keys: o Portão do Chaveiro."""
from .base import *  # noqa: F401,F403

EVENTOS = [{"id": "perda", "nome": P("Você perde uma parte", "You lose one part")}, {"id": "roubo", "nome": P("Alguém rouba uma parte", "Someone steals one part")}, {"id": "ausencia", "nome": P("Você fica fora do ar por meses", "You are out of reach for months")}, {"id": "empresa", "nome": P("A empresa fecha ou bloqueia", "The company closes or blocks you")}]
ARRANJOS = [
    {"id": "papel", "nome": P("Um papel na gaveta", "A piece of paper in the drawer"), "texto": P("Uma chave só, com você.", "A single key, with you."), "aguenta": ["empresa"], "fb": P("Com um papel só, basta perder ou alguém achar.", "With one piece of paper, losing it or someone finding it is enough.")},
    {"id": "empresa", "nome": P("Uma empresa guarda", "A company keeps it"), "texto": P("Você entra com senha; a chave fica com ela.", "You log in with a password; the company holds the key."), "aguenta": ["perda", "ausencia"], "fb": P("A empresa ajuda se você esquecer a senha, mas você depende dela.", "The company helps if you forget your password, but you depend on it.")},
    {"id": "tres", "nome": P("Três chaves, bastam duas", "Three keys, any two will do"), "texto": P("Uma com você, uma com um parente, uma no cofre.", "One with you, one with a relative, one in a safe."), "aguenta": ["perda", "roubo", "ausencia", "empresa"], "fb": P("Dá mais trabalho, mas nenhuma parte sozinha resolve nem estraga.", "It's more work, but no single part can solve or ruin it.")},
]

LICOES = [
    licao("par-de-chaves", 5, "ouri", ("Um par de chaves", "A pair of keys"),
          "chave-publica-e-chave-privada", ("Chave pública e chave privada explicadas sem matemática", "Public key and private key explained without maths"),
          ("Entenda o par de chaves: a que você mostra e a que você nunca conta. É a base de assinaturas e carteiras.",
           "Understand the pair of keys: the one you show and the one you never tell. It is the basis of signatures and wallets."),
          [
              cartao("No meu portão as chaves saem aos **pares**. Uma é **pública**: pode pregar na porta. A outra é **privada**: não se mostra a ninguém, nem a mim.",
                     "At my gate keys come in **pairs**. One is **public**: you can nail it to your door. The other is **private**: you show it to nobody, not even me.",
                     ("Duas chaves que nasceram juntas", "Two keys born together"),
                     termo=("Chave privada", "Private key", "O segredo que permite assinar em seu nome. Quem tem, pode agir como você.", "The secret that lets you sign in your name. Whoever has it can act as you.")),
              cartao("A pública serve para os outros **conferirem** o que a privada assinou. Dá para sair da privada para a pública; o contrário, não.",
                     "The public one is for others to **check** what the private one signed. You can go from private to public; not the other way round.",
                     ("Uma confere a outra", "One checks the other"), quem="centipede",
                     termo=("Chave pública", "Public key", "A parte que se mostra. Serve para conferir assinaturas e formar o endereço de uma conta.", "The part you show. It is used to check signatures and to form an account's address.")),
          ],
          [
              banc(("O que se pode mostrar e o que nunca se mostra?", "What can you show and what do you never show?"),
                   classificar([("mostra", "Pode mostrar", "Fine to show"), ("nunca", "Nunca mostrar", "Never show")], [
                       ("O endereço para receber fichas", "The address for receiving tokens", "mostra", "Sem o endereço ninguém consegue mandar nada.", "Without the address nobody can send anything."),
                       ("As palavras de recuperação da carteira", "The wallet's recovery words", "nunca", "Essas palavras recriam a chave privada inteira.", "Those words recreate the whole private key."),
                       ("A chave pública", "The public key", "mostra", "Ela existe para os outros conferirem.", "It exists for others to check with."),
                       ("Uma foto da chave privada, só para um amigo guardar", "A photo of the private key, just for a friend to keep", "nunca", "Quem tem a foto tem a chave.", "Whoever has the photo has the key.")]),
                   [("Pergunte: com isto, alguém consegue assinar como eu?", "Ask: with this, could someone sign as me?"), ("Se consegue, nunca se mostra.", "If they could, you never show it."), ("O número da casa pode ir no envelope. A chave da porta, não.", "Your house number can go on the envelope. Your door key can't.")],
                   ("Público para conferir e receber; privado para assinar.", "Public for checking and receiving; private for signing.")),
              esc(("O “suporte” pede as suas palavras de recuperação para “validar a conta”. O que é isso?", "“Support” asks for your recovery words to “validate the account”. What is this?"), [
                  op("Procedimento normal de qualquer empresa séria.", "Normal procedure at any serious company.", False, "Nenhum suporte de verdade precisa delas.", "No real support ever needs them."),
                  op("Golpe. Quem tem as palavras tem a chave.", "A scam. Whoever has the words has the key.", True, "Encerre a conversa e procure o canal oficial.", "End the conversation and go to the official channel."),
                  op("Seguro, desde que seja por telefone.", "Safe, as long as it's over the phone.", False, "O canal não muda nada: o pedido é o golpe.", "The channel changes nothing: the request is the scam.")],
                  [("Para que servem essas palavras?", "What are those words for?"), ("Elas recriam a chave privada em qualquer aparelho.", "They recreate the private key on any device."), ("O chaveiro nunca pede a sua chave “só para conferir se é sua”.", "A locksmith never asks for your key “just to check it's yours”.")],
                  ("Regra sem exceção: ninguém honesto pede a sua chave privada ou as palavras dela.", "A rule with no exceptions: nobody honest asks for your private key or its words."), quem="caco"),
              esc(("Lina publicou a chave pública dela no mural. O que um curioso consegue fazer com isso?", "Lina put her public key on the noticeboard. What can a curious person do with it?"), [
                  op("Gastar as fichas que ela tem guardadas.", "Spend the tokens she has put away.", False, "Para gastar é preciso a privada.", "Spending needs the private one."),
                  op("Descobrir a chave privada na hora.", "Work out the private key at once.", False, "O caminho da pública para a privada é impraticável.", "Going from public to private is impractical."),
                  op("Conferir as assinaturas feitas por ela.", "Check the signatures that she has made.", True, "É exatamente para isso que ela serve.", "That's exactly what it's for.")],
                  [("Qual das duas assina?", "Which of the two signs?"), ("A pública só confere.", "The public one only checks."), ("Conhecer a letra de alguém ajuda a conferir um bilhete, não a escrever por ela.", "Knowing someone's handwriting helps you check a note, not write for them.")],
                  ("Publicar a chave pública é normal. Só lembre que ela pode ligar as suas ações umas às outras.", "Publishing the public key is normal. Just remember it can link your actions together.")),
          ],
          ("A chave **privada** assina e nunca se mostra; a **pública** confere e pode ser vista.", "The **private** key signs and is never shown; the **public** key checks and can be seen.")),

    licao("assinar-e-conferir", 6, "centipede", ("Assinar e conferir", "Signing and checking"),
          "assinatura-digital-como-funciona", ("Assinatura digital: como funciona e o que ela prova", "Digital signature: how it works and what it proves"),
          ("Confira selos digitais, recuse os que não batem e entenda o que uma assinatura prova e o que não prova.",
           "Check digital seals, refuse those that don't match and understand what a signature proves and doesn't prove."),
          [
              cartao("Assinar é selar a **impressão** da mensagem com a chave privada. O selo vale só para **aquele texto**: mude uma vírgula e ele não serve mais.",
                     "Signing is sealing the message's **fingerprint** with the private key. The seal is only good for **that text**: change a comma and it no longer works.",
                     ("Selo feito sob medida", "A made-to-measure seal"),
                     termo=("Assinatura digital", "Digital signature", "Um selo feito com a chave privada sobre um conteúdo. Qualquer um confere com a chave pública.", "A seal made with the private key over some content. Anyone can check it with the public key.")),
              cartao("Quem confere faz duas coisas: tira a impressão da mensagem e confere, com a chave pública, se o selo **combina** com ela. Combina? A mensagem é a mesma, e foi essa chave que assinou. No jogo, a conta do selo aparece como uma segunda peça, para comparar a olho.",
                     "Whoever checks does two things: takes the message's fingerprint and checks, with the public key, whether the seal **matches** it. It does? The message is the same, and that key signed it. In the game, the seal's result shows up as a second tile, so you can compare by eye.",
                     ("Como a vizinha confere", "How a neighbour checks"), quem="ouri"),
          ],
          [
              banc(("Três pedidos chegaram com selo. Confira cada um com a chave pública e aceite ou recuse.", "Three sealed requests arrived. Check each with the public key and accept or refuse."),
                   {"tipo": "selo", "pedidos": [
                       {"de": P("Rosa", "Rosa"), "texto": P("Entreguem 4 cestos a Lina.", "Give 4 baskets to Lina."), "fb": P("As impressões batem: é o texto que a chave de Rosa assinou.", "The fingerprints match: it's the text Rosa's key signed.")},
                       {"de": P("Bento", "Bento"), "texto": P("Entreguem 40 cestos a Caco.", "Give 40 baskets to Caco."), "original": P("Entreguem 4 cestos a Caco.", "Give 4 baskets to Caco."), "fb": P("Bento assinou 4, e alguém pôs um zero no caminho.", "Bento signed 4, and someone added a zero on the way.")},
                       {"de": P("Lina", "Lina"), "texto": P("Troquem a fechadura do celeiro.", "Change the barn's lock."), "outraChave": True, "fb": P("O selo foi feito por outra chave: não é a de Lina.", "The seal was made with another key: it isn't Lina's.")}]},
                   [("Clique para conferir e compare as duas peças.", "Click to check and compare the two tiles."), ("Peças iguais, aceite. Diferentes, recuse.", "Same tiles, accept. Different, refuse."), ("Se a peça da mensagem é 7F3A e a do selo também, vale. Se a do selo é 02B9, algo mudou.", "If the message's tile is 7F3A and so is the seal's, it's valid. If the seal's is 02B9, something changed.")],
                   ("Selo que não bate pode ser texto mudado ou chave errada. Nos dois casos, recuse.", "A seal that doesn't match may be changed text or the wrong key. Refuse in both cases.")),
              esc(("Um pedido tem assinatura válida de Bento. O que isso prova com certeza?", "A request carries Bento's valid signature. What does that prove for certain?"), [
                  op("Que Bento leu o pedido e quis assinar.", "That Bento read the request and meant to sign.", False, "Alguém pode ter roubado a chave, ou enganado Bento.", "Someone may have stolen the key, or tricked Bento."),
                  op("Que a chave de Bento assinou este texto.", "That Bento's key signed exactly this text, as is.", True, "É isso, nem mais nem menos.", "That's it, no more and no less."),
                  op("Que o pedido é justo e pode ser pago.", "That the request is fair and can be paid.", False, "Assinatura não julga conteúdo.", "A signature doesn't judge content.")],
                  [("A assinatura vem da pessoa ou da chave?", "Does the signature come from the person or the key?"), ("O sistema só vê a chave.", "The system only sees the key."), ("Um carimbo na carta prova que o carimbo foi usado, não quem estava com ele na mão.", "A stamp on a letter proves the stamp was used, not who was holding it.")],
                  ("Prova sobre a chave e o texto. Sobre a pessoa e a intenção, só outras evidências.", "It proves something about the key and the text. About the person and intent, only other evidence does.")),
              esc(("Rosa assinou um pedido errado e quer desfazer. A assinatura pode ser “desassinada”?", "Rosa signed a wrong request and wants to undo it. Can a signature be “unsigned”?"), [
                  op("Sim, basta apagar a chave que assinou.", "Yes, just delete the key that signed it.", False, "Aí ela perderia o acesso, e o selo continuaria valendo.", "Then she'd lose access, and the seal would still be valid."),
                  op("Sim, trocando a chave pública por outra.", "Yes, by swapping the public key for another.", False, "O selo antigo continua válido para a chave antiga.", "The old seal stays valid for the old key."),
                  op("Não: o jeito é corrigir com outro registro.", "No: you can only correct it with a new record.", True, "Como no livro: corrige-se com uma linha nova, se a outra parte aceitar.", "As in the book: you correct with a new line, if the other party agrees.")],
                  [("Lembre da regra do livro da vila.", "Remember the village book's rule."), ("Não se apaga: acrescenta-se.", "You don't erase: you add."), ("Assinou um recibo errado? Faz-se outro que corrige o primeiro.", "Signed a wrong receipt? You make another that corrects it.")],
                  ("Por isso, leia antes de assinar. Sempre.", "So read before you sign. Always."), quem="caco"),
          ],
          ("Assinatura válida prova que **aquela chave** assinou **aquele texto**. Não prova intenção nem justiça.", "A valid signature proves **that key** signed **that text**. It doesn't prove intent or fairness.")),

    licao("guardar-a-chave", 6, "ouri", ("Guardar a chave", "Keeping the key"),
          "como-guardar-chave-custodia", ("Custódia: quem guarda a chave e o que acontece se ela sumir", "Custody: who keeps the key and what happens if it's lost"),
          ("Papel, empresa ou várias chaves: teste cada arranjo contra perda, roubo, ausência e falência.",
           "Paper, a company or several keys: test each set-up against loss, theft, absence and bankruptcy."),
          [
              cartao("“Esqueci minha senha” existe porque alguém manda no sistema. Numa rede sem dono, chave perdida é **porta fechada para sempre**.",
                     "“Forgot my password” exists because someone runs the system. On a network with no owner, a lost key is a **door closed forever**.",
                     ("Não há segunda via", "There is no replacement"),
                     termo=("Custódia", "Custody", "Quem fica com a chave: você mesmo ou uma empresa em seu nome.", "Who holds the key: you yourself or a company on your behalf.")),
              cartao("Guardar sozinho dá controle e responsabilidade. Deixar com uma empresa dá ajuda e dependência. **Várias chaves** dividem o risco e dão trabalho. Não há arranjo perfeito.",
                     "Keeping it yourself gives control and responsibility. Leaving it with a company gives help and dependence. **Several keys** share the risk and take work. No set-up is perfect.",
                     ("Escolha o risco que você aguenta", "Choose the risk you can live with"), quem="centipede",
                     termo=("Múltiplas assinaturas", "Multi-signature", "Arranjo em que é preciso mais de uma chave, por exemplo duas de três, para autorizar.", "A set-up that needs more than one key, for example two out of three, to authorise.")),
          ],
          [
              banc(("Ajude três pessoas a escolher como guardar. Teste o arranjo antes de recomendar.", "Help three people choose how to keep it. Test the set-up before recommending."),
                   {"tipo": "custodia", "arranjos": ARRANJOS, "eventos": EVENTOS, "casos": [
                       {"texto": P("Caco vive **esquecendo senhas**, guarda pouca coisa e aceita depender de alguém. O arranjo de três chaves é trabalho demais para ele.", "Caco keeps **forgetting passwords**, holds very little and accepts depending on someone. The three-key set-up is too much work for him."), "precisa": ["perda"], "evita": ["tres"], "fbEvita": P("Funcionaria, mas ele disse que é trabalho demais para o pouco que guarda.", "It would work, but he said it's too much work for the little he holds."), "fb": P("Com a empresa ele recupera o acesso. Em troca, depende dela.", "With the company he can regain access. In return, he depends on it.")},
                       {"texto": P("A associação da vila guarda o **caixa de todos**. Não pode sumir com um **roubo** nem com a perda de uma parte.", "The village association keeps **everyone's money**. It can't vanish with one **theft** or the loss of one part."), "precisa": ["roubo", "perda"], "fb": P("Duas de três: um ladrão com uma chave não leva nada, e uma perda não tranca o caixa.", "Two out of three: a thief with one key gets nothing, and one loss doesn't lock the money away.")},
                       {"texto": P("Lina guarda uma lembrança **sem valor em dinheiro**. Só não quer depender de **empresa nenhuma**, e quer a solução mais simples possível.", "Lina keeps a souvenir with **no money value**. She just doesn't want to depend on **any company**, and wants the simplest option."), "precisa": ["empresa"], "evita": ["tres"], "fbEvita": P("Também resolve, mas ela pediu o mais simples.", "It works too, but she asked for the simplest."), "fb": P("Um papel basta para uma lembrança. Se fosse algo de valor, seria pouco.", "A piece of paper is enough for a souvenir. For anything valuable it wouldn't be.")}]},
                   [("Leia o que a pessoa mais teme.", "Read what the person fears most."), ("Teste um arranjo e veja se ele aguenta o que está marcado como pedido.", "Test a set-up and see whether it survives what is marked as needed."), ("Quem teme perder a chave de casa deixa uma com a vizinha. Quem teme a vizinha, não.", "Someone afraid of losing their house key leaves one with a neighbour. Someone afraid of the neighbour doesn't.")],
                   ("A pergunta não é “qual é o mais seguro?”, e sim “seguro contra quê?”.", "The question isn't “which is safest?” but “safe against what?”.")),
              esc(("Uma empresa que guardava chaves de clientes quebrou. O que os clientes descobriram?", "A company that kept customers' keys went bankrupt. What did the customers find out?"), [
                  op("Que nada mudou, porque a rede é descentralizada.", "That nothing changed, because the network is decentralised.", False, "A rede seguiu, mas as chaves estavam com a empresa.", "The network went on, but the company held the keys."),
                  op("Que tinham uma promessa da empresa, não a chave.", "That they had a promise from the company, not the key.", True, "Sem a chave, resta entrar na fila de credores.", "Without the key, all that's left is to queue with the creditors."),
                  op("Que bastava criar outra senha no aplicativo.", "That they only had to create a new app password.", False, "Senha é da empresa, e ela fechou.", "The password belongs to the company, and it closed.")],
                  [("Quem tinha as chaves?", "Who had the keys?"), ("A rede obedece a quem assina, e quem assinava era a empresa.", "The network obeys whoever signs, and the company was signing."), ("Deixou as joias na loja e a loja faliu: você tem um recibo, não as joias.", "You left your jewels at the shop and it went bust: you have a receipt, not the jewels.")],
                  ("Isso já aconteceu mais de uma vez com corretoras. Custódia de empresa pede regra, fiscalização e escolha cuidadosa.", "This has happened more than once with exchanges. Company custody calls for rules, oversight and careful choice.")),
              esc(("Onde **não** guardar as palavras de recuperação?", "Where should you **not** keep recovery words?"), [
                  op("Numa foto guardada na nuvem.", "In a photo stored in the cloud.", True, "Uma conta invadida e a chave vai junto.", "One hacked account and the key goes with it."),
                  op("Num papel guardado em lugar seguro.", "On paper, kept in a safe place.", False, "Tem riscos, mas ninguém copia de longe.", "It has risks, but nobody can copy it from afar."),
                  op("Dividida em partes, em lugares diferentes.", "Split into parts, in different places.", False, "Não é a pior, mas cuidado: perder uma parte perde tudo. O jeito certo de dividir é exigir várias assinaturas.", "Not the worst, but careful: lose one part and you lose everything. The right way to split is to require several signatures.")],
                  [("Quem consegue alcançar cada lugar?", "Who can reach each place?"), ("O que está ligado à internet pode ser alcançado de longe.", "Whatever is online can be reached from afar."), ("Esconder a chave debaixo do tapete é ruim. Publicar a foto do tapete é pior.", "Hiding the key under the mat is bad. Posting a photo of the mat is worse.")],
                  ("Longe da internet e longe de um lugar só.", "Off the internet and not all in one place."), quem="caco"),
          ],
          ("Numa rede sem dono **não há segunda via**. Escolha a custódia pelo risco que mais preocupa.", "On a network with no owner **there is no replacement**. Choose custody by the risk that worries you most.")),

    licao("chave-nao-e-pessoa", 5, "caco", ("A chave não é a pessoa", "The key is not the person"),
          "blockchain-anonimato-e-identidade", ("Blockchain é anônima? Chave, endereço e identidade", "Is blockchain anonymous? Key, address and identity"),
          ("Endereço não é nome, mas também não é anonimato. Entenda pseudônimo, rastro público e por que a chave não prova quem é a pessoa.",
           "An address is not a name, but it isn't anonymity either. Understand pseudonyms, public trails and why a key doesn't prove who someone is."),
          [
              cartao("Na rede eu não sou “Caco”. Sou um endereço, tipo **C4-7F3A**. É um apelido: esconde meu nome, mas **tudo** o que o apelido faz fica à vista.",
                     "On the network I'm not “Caco”. I'm an address, like **C4-7F3A**. It's a nickname: it hides my name, but **everything** the nickname does is in plain sight.",
                     ("Apelido, não invisibilidade", "A nickname, not invisibility"),
                     termo=("Pseudônimo", "Pseudonym", "Um apelido fixo. Quem descobre uma vez de quem ele é passa a ver todo o histórico.", "A fixed nickname. Whoever finds out once whose it is can see the whole history.")),
              cartao("O contrário também engana: ver a chave de alguém assinar **não prova quem estava com ela**. Para saber que Lina é Lina, alguém de fora precisa confirmar.",
                     "The opposite is misleading too: seeing someone's key sign **doesn't prove who was holding it**. To know Lina is Lina, someone outside must confirm it.",
                     ("Quem confirma que é você?", "Who confirms it's you?"), quem="ouri",
                     termo=("Certificação de identidade", "Identity certification", "Uma instituição confere documentos e liga uma chave a uma pessoa.", "An institution checks documents and links a key to a person.")),
          ],
          [
              esc(("Bento pagou um café usando o endereço dele na rede aberta. O dono do café sabe que foi Bento. O que mais ele pode ver?", "Bento paid for a coffee using his address on an open network. The café owner knows it was Bento. What else can they see?"), [
                  op("Nada: fora este café, tudo continua anônimo.", "Nothing: apart from this coffee, it's all anonymous.", False, "O apelido caiu: agora o dono sabe de quem é.", "The nickname is out: now the owner knows whose it is."),
                  op("A chave privada que Bento usou para pagar.", "The private key Bento used to pay.", False, "Essa nunca aparece na rede.", "That never appears on the network."),
                  op("Todos os outros pagamentos feitos pelo endereço.", "Every other payment ever made from that same address.", True, "O livro é público e guarda tudo.", "The book is public and keeps everything.")],
                  [("O livro da rede aberta é público.", "The open network's book is public."), ("Ligou o nome ao apelido, ligou a tudo o que o apelido fez.", "Link the name to the nickname and you link it to everything the nickname did."), ("Descobriu quem é o autor mascarado de um diário público? Agora você leu o diário dele.", "Found out who the masked author of a public diary is? Now you've read their diary.")],
                  ("Rede aberta não é anônima: é pseudônima, com memória longa.", "An open network isn't anonymous: it's pseudonymous, with a long memory.")),
              banc(("O que a assinatura sozinha mostra e o que precisa de alguém de fora?", "What does the signature alone show and what needs someone from outside?"),
                   classificar([("chave", "A chave mostra", "The key shows it"), ("fora", "Precisa de confirmação de fora", "Needs outside confirmation")], [
                       ("Este texto foi assinado pela chave C4-7F3A", "This text was signed by key C4-7F3A", "chave", "É a conta que a rede faz.", "That's the sum the network does."),
                       ("Quem usa a chave C4-7F3A é maior de idade", "Whoever uses key C4-7F3A is an adult", "fora", "A chave não tem idade.", "A key has no age."),
                       ("As duas mensagens vieram da mesma chave", "Both messages came from the same key", "chave", "Basta conferir as duas com a mesma pública.", "Just check both with the same public key."),
                       ("O diploma foi dado por uma escola que existe", "The diploma was issued by a school that exists", "fora", "É preciso saber se a chave é mesmo da escola.", "You need to know whether the key really is the school's.")]),
                   [("A chave sabe fazer uma coisa: assinar textos.", "The key can do one thing: sign texts."), ("Idade, nome e escola são fatos do mundo.", "Age, name and school are facts about the world."), ("A assinatura do cheque confere, mas só o banco diz se a conta é daquela pessoa.", "The signature on the cheque matches, but only the bank says whether the account is that person's.")],
                   ("Chave liga textos entre si. Ligar a chave a uma pessoa é trabalho de instituições.", "A key links texts to each other. Linking the key to a person is a job for institutions."), quem="centipede"),
              esc(("Uma escola quer emitir diplomas digitais que qualquer empresa possa conferir. O que é indispensável?", "A school wants to issue digital diplomas that any company can check. What is essential?"), [
                  op("Publicar a chave pública da escola em lugar oficial.", "Publishing the school's public key in an official place.", True, "Sem saber que a chave é da escola, o selo não diz nada.", "Without knowing the key is the school's, the seal says nothing."),
                  op("Pôr o nome e as notas de todos num livro público.", "Putting everyone's names and grades in a public book.", False, "Isso exporia os alunos sem ajudar na conferência.", "That would expose the pupils without helping the check."),
                  op("Trocar a chave todo dia, para ninguém ter tempo de copiar.", "Changing the key every day, so nobody has time to copy it.", False, "Aí ninguém conseguiria conferir os diplomas antigos.", "Then nobody could check older diplomas.")],
                  [("Com o que a empresa confere o selo?", "What does the company check the seal with?"), ("Com a chave pública. E como sabe que é da escola?", "With the public key. And how does it know it's the school's?"), ("O carimbo vale porque o cartório tem o modelo dele guardado.", "The stamp counts because the registry keeps a sample of it.")],
                  ("Repare: diploma digital funciona com assinatura e uma chave oficial. Blockchain é opcional.", "Notice: a digital diploma works with a signature and an official key. Blockchain is optional."), quem="ouri"),
          ],
          ("Endereço é **pseudônimo**, não anonimato. E chave não prova **quem** é a pessoa.", "An address is a **pseudonym**, not anonymity. And a key doesn't prove **who** the person is.")),

    desafio("o-pedido-suspeito", 7, "ouri", ("O pedido suspeito", "The suspicious request"),
            [
                banc(("Quatro pedidos chegaram ao portão numa noite só. Confira os selos.", "Four requests reached the gate in a single night. Check the seals."),
                     {"tipo": "selo", "pedidos": [
                         {"de": P("Associação", "Association"), "texto": P("Paguem 30 moedas pelo conserto da ponte.", "Pay 30 coins for the bridge repair."), "fb": P("Selo em ordem.", "The seal is in order.")},
                         {"de": P("Associação", "Association"), "texto": P("Paguem 30 moedas na conta nova de Zito.", "Pay 30 coins into Zito's new account."), "original": P("Paguem 30 moedas na conta de Bento.", "Pay 30 coins into Bento's account."), "fb": P("Trocaram o destino depois do selo.", "The destination was swapped after sealing.")},
                         {"de": P("Lina", "Lina"), "texto": P("Avisem que a feira muda para sábado.", "Announce that the market moves to Saturday."), "fb": P("Tudo certo com este.", "All fine with this one.")},
                         {"de": P("Rosa", "Rosa"), "texto": P("Entreguem as chaves do celeiro ao portador.", "Give the barn keys to the bearer."), "outraChave": True, "fb": P("Outra chave fez este selo.", "Another key made this seal.")}]},
                     [("Confira um por um, sem julgar pelo nome.", "Check them one by one, without judging by the name."), ("Dois passam e dois não.", "Two pass and two don't."), ("Peça da mensagem igual à do selo: aceite. Diferente: recuse.", "Message tile equal to the seal's tile: accept. Different: refuse.")],
                     ("Nome escrito no pedido qualquer um escreve. Selo que bate, não.", "Anyone can write a name on a request. Not a seal that matches.")),
                esc(("Um quinto pedido chega com o selo **válido** da Associação: “transfiram todo o caixa agora, é urgente, não avisem ninguém”. O que fazer?", "A fifth request arrives with the Association's **valid** seal: “transfer all the money now, it's urgent, tell nobody”. What do you do?"), [
                    op("Pagar logo: o selo é válido e o prazo é curto.", "Pay at once: the seal is valid and time is short.", False, "O selo prova a chave, não a intenção. A chave pode ter sido roubada.", "The seal proves the key, not the intent. The key may have been stolen."),
                    op("Confirmar com a Associação por outro caminho antes.", "Confirm with the Association by another route first.", True, "Urgência e segredo juntos são sinal clássico de golpe.", "Urgency and secrecy together are a classic sign of a scam."),
                    op("Pagar só a metade e esperar a resposta.", "Pay only half and wait for an answer.", False, "Metade de um golpe ainda é golpe.", "Half a scam is still a scam.")],
                    [("O que uma assinatura válida não prova?", "What does a valid signature not prove?"), ("Chave roubada também assina direitinho.", "A stolen key signs perfectly well too."), ("Recebeu do número da sua mãe um pedido estranho de dinheiro? Ligue para ela.", "Got an odd request for money from your mum's number? Call her.")],
                    ("Selo válido, pedido estranho: confirme por outro caminho.", "Valid seal, strange request: confirm by another route."), quem="caco"),
                esc(("Descobriu-se: a chave da Associação ficava num computador só, de uma pessoa. O que mudar?", "It turns out the Association's key was on one computer, belonging to one person. What should change?"), [
                    op("Uma senha mais longa no computador.", "A longer password on the computer.", False, "Continua sendo um lugar só para invadir ou perder.", "It's still a single place to break into or lose."),
                    op("Publicar a chave privada para todos vigiarem.", "Publish the private key so everyone can watch it.", False, "Aí qualquer um assinaria pela Associação.", "Then anyone could sign for the Association."),
                    op("Exigir duas assinaturas de três pessoas.", "Require two signatures out of three people.", True, "Uma chave roubada sozinha não paga mais nada.", "A single stolen key can't pay anything any more.")],
                    [("Qual era o ponto único de falha?", "What was the single point of failure?"), ("Uma chave, uma pessoa, um computador.", "One key, one person, one computer."), ("Cofre de banco costuma precisar de dois funcionários ao mesmo tempo.", "A bank vault usually needs two employees at once.")],
                    ("Dividir o poder de assinar protege contra roubo, perda e contra o próprio tesoureiro.", "Splitting the power to sign protects against theft, loss and even the treasurer.")),
            ],
            ("Confira o **selo** e também o **bom senso**: pedido urgente e secreto se confirma por outro caminho.", "Check the **seal** and also use **common sense**: an urgent, secret request gets confirmed by another route.")),
]
