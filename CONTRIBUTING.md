# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, fonte vencida, tradução, acessibilidade, ideia de lição).
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`.
3. Onde fica cada coisa:
   - lições e desafios: `ferramentas/conteudo/m01.py` a `m10.py` (rode `python3 ferramentas/gerar_conteudo.py`);
   - página do jogo e 404: `ferramentas/gerar_pagina.py`; ementa: `conteudo/site.json` e `ferramentas/gerar_ementa.py`; páginas de aula: `ferramentas/gerar_aulas.py`;
   - o jogo: `js/jogo/` e `css/jogo.css`;
   - a pintura dos azulejos: `ferramentas/arte/` (rode `python3 ferramentas/gerar_arte.py nome-da-peca`; precisa de Pillow, numpy e Playwright). As imagens prontas ficam em `img/arte/`.
4. Sirva a pasta (`python3 -m http.server 8765`), instale `npm i --no-save playwright axe-core` e rode os testes descritos no README. O check `conteudo` do CI precisa passar.

## Regras de conteúdo

- Todo texto em português e inglês, em linguagem simples, sem exigir programação.
- Três pistas por exercício (pergunta, onde olhar, exemplo resolvido) e previsão antes de mexer nas bancadas que surpreendem.
- Nas perguntas de escolha, a certa não pode se entregar: posição variada, tamanhos parecidos e às vezes uma errada mais comprida. O gerador confere e recusa o desequilíbrio.
- Toda situação diz onde simplifica.
- Caso real só com fonte e data, anotado em `docs/cku.md`. Venceu a revisão, confira de novo.
- Fora do escopo, pelo GDD: ensinar a investir, recomendar ativos, usar dinheiro ou chaves de verdade e programar contratos.
- Hash não é criptografia reversível; registro íntegro não é registro verdadeiro; a solução centralizada pode ser a melhor resposta.
- Cor nunca é o único sinal, e tudo se joga só com o teclado.

O currículo segue o [GDD do Centipede.chain](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/centipede-chain.md) no hub da Code Fauna: mudanças de currículo começam lá.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
