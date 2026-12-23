# Centipede.chain

**Every link remembers.**
Jogo educacional gratuito e open source da [Code Fauna](https://yucavalcante.com/code-fauna/): blockchain explicada do zero, em português e inglês, sem programar.

**Jogar:** [yucavalcante.com/centipede-chain](https://yucavalcante.com/centipede-chain/) · **Ementa:** [/ementa/](https://yucavalcante.com/centipede-chain/ementa/)

![Centipede.chain: a vila de azulejos e a centopeia](img/og.png)

## O jogo

Numa vila sem cartório, cada casa guarda uma cópia do livro de registros. Com a lacraia Centipede, o caracol Caco e o ouriço Mestre Ouri, você confere registros, vê o que acontece quando alguém mexe num bloco antigo, escolhe as regras de acordo e, no fim, escreve um parecer: aqui blockchain serve ou não serve? Muitas vezes a resposta certa é um banco de dados comum.

No ar: **os 10 mundos**, com 40 lições e 10 desafios.

| Mundo | Lugar | Lições |
| --- | --- | --- |
| 01 Ledger | Casa do Livro | O que é um livro de registros, Quem segura a caneta, Quando uma cópia só vira problema, Só acrescentar, nunca rasgar |
| 02 Fingerprint | Olaria | A impressão de um texto, Uma letra muda tudo, Impressão não é cofre, Intacto não quer dizer verdadeiro |
| 03 Blocks | Aqueduto | O que cabe num bloco, O elo com o anterior, Adulterar um bloco, Refazer a corrente inteira |
| 04 Copies | Rua das Casas | Um livro em cada casa, A notícia de porta em porta, Quando uma casa cai, O preço de copiar |
| 05 Agreement | Praça do Coreto | Duas versões, uma decisão, Quantas casas podem falhar, Prova de trabalho, Prova de participação |
| 06 Keys | Portão do Chaveiro | Um par de chaves, Assinar e conferir, Guardar a chave, A chave não é a pessoa |
| 07 Coins | Feira | Moeda, ficha e papel com carimbo, O caminho de uma transferência, Preço, valor e risco, Cheiro de golpe |
| 08 Contracts | Moinho | Uma regra que se cumpre sozinha, O mundo de fora, Quando a regra erra, O papel e o código |
| 09 Cases | Porto | Dinheiro: Pix, Drex e El Salvador, Governo: RBB, identidade e Estônia, Empresas: dois navios que afundaram, Ler uma notícia sem cair no exagero |
| 10 Verdict | Casa da Câmara | Precisa mesmo de blockchain?, As alternativas na mesa, Custos e riscos na balança, Defender um parecer |

**Como é jogar:** o endereço abre o jogo. A tela inteira é uma parede de azulejos; cada lição concluída queima uma peça só sua, calculada com a impressão da peça anterior, e a centopeia leva essas peças nos segmentos. As lições vêm em tela focada, um passo por vez, com perguntas e doze tipos de bancada: classificar, pôr em ordem, tirar impressões digitais, montar e adulterar a corrente, espalhar uma notícia de casa em casa, contar votos, procurar um número de prova, conferir selos, guardar chaves, regular a comporta de um contrato, percorrer a árvore de decisão e escrever o parecer. Há pistas em três degraus, previsão com grau de certeza, revisão espaçada, diagnóstico "Já sei um pouco", caderno, conquistas, sons e certificado com código de validação.

**O que o jogo não faz:** não ensina a investir, não recomenda ativos, não usa dinheiro nem chaves de verdade e não ensina a programar contratos. Os casos reais têm fonte e data em [docs/cku.md](docs/cku.md).

## Para desenvolver

```
python3 -m http.server 8765
npm i --no-save playwright axe-core
node --test testes/logica.test.mjs
node testes/jogo.mjs http://localhost:8765/            # joga tudo; "01 02" no fim joga só esses mundos
node testes/conta.mjs http://localhost:8765/
node testes/acessibilidade.mjs http://localhost:8765/  # "celular bancadas" no fim roda só essa parte
```

Veja [CONTRIBUTING.md](CONTRIBUTING.md) para saber onde fica cada coisa, [ACESSIBILIDADE.md](ACESSIBILIDADE.md) para a auditoria WCAG e [AUDITORIA-UIUX.md](AUDITORIA-UIUX.md) para a de UI/UX. A referência do currículo é o [GDD](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/centipede-chain.md) no hub.

## Licenças

- Código: [GNU AGPL-3.0](LICENSE).
- Conteúdo, textos e arte: [CC BY-NC-SA 4.0](LICENSE-CONTEUDO).
- Fontes (Playfair Display, Source Sans 3, JetBrains Mono): SIL Open Font License, em `fontes/`.
- supabase-js (só para a conta opcional): MIT, em `js/vendor/`.
- Nomes e logos da Code Fauna seguem a [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md).
