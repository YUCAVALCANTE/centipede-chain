# Acessibilidade do Centipede.chain

A meta é **avaliar a aderência à WCAG 2.2 nível AA, sem alegar conformidade antes de uma auditoria com pessoas**. Este arquivo registra o que já foi conferido, o que foi corrigido e o que falta.

## Auditoria automática de 23/12/2026

**Como foi feita:** axe-core 4 no Chromium (Playwright), com as regras WCAG 2.0, 2.1 e 2.2 A/AA e as boas práticas do axe, em três tamanhos: computador (1280 px), iPhone 13 e 320 px. Além do axe, o teste confere rolagem lateral, alvos de toque (24 px; 44 px nos controles do celular) e se o foco do teclado fica sempre à vista, sem sumir atrás do rodapé fixo (2.4.11). O script é `testes/acessibilidade.mjs` e roda no GitHub a cada pull request e na main (check `conteudo`).

**O que foi auditado em cada tamanho:** 25 telas (início, parede com progresso, inglês, ajustes, entrar, cartão, escolha, resposta certa e errada, número com pistas, revisar conceito, fim de lição, revisão, caderno, coleção, diagnóstico, certificado, ementa, aula, 404 e o percurso do teclado) e todos os tipos e modos de bancada em três momentos: previsão, bancada aberta e bancada resolvida.

**Resultado:** 0 problemas nos três tamanhos.

### Encontrado e corrigido

| Problema | Critério | Correção |
|---|---|---|
| Rolagem lateral em 320 px no topo, nas tabelas, na coleção, no diagnóstico e nas aulas | 1.4.10 | Grades com largura mínima flexível e topo mais compacto. |
| Botões e links com menos de 44 px no celular | 2.5.8 | Altura mínima de 44 px. |
| Elemento focado podia parar atrás do rodapé fixo da lição | 2.4.11 | Margem de rolagem e teste próprio, com a tecla Tab. |
| Regra do contrato usava a lista padrão do navegador e uma tabela que não cabia no celular | 1.4.10, 1.3.1 | Virou grupo de botões de escolha com legenda e casos em lista, com a cena da comporta ao lado do texto. |
| Escolha única e múltipla tinham a mesma marca quadrada | 1.3.3 | Redonda para uma só, quadrada para várias. |

### Como o jogo atende

- **Teclado:** tudo funciona sem mouse. Setas e números escolhem respostas; cartões sobem e descem com botões, e arrastar é só um atalho; casas, selos e blocos são botões.
- **Leitor de tela:** cada tela leva o foco ao título; acertos, erros e passos das bancadas são anunciados numa região viva; toda figura que informa tem texto equivalente (a impressão digital aparece escrita, a comporta diz o que fez, cada casa diz se já sabe da notícia).
- **Cor nunca é o único sinal:** ✓, ✗, "!", peça lascada, elo partido e o texto do estado.
- **Movimento:** centopeia, forno, comporta e transições param com a preferência do sistema ou com o ajuste do jogo.
- **Som:** desligável, e nenhum conteúdo depende dele.
- **Texto maior** nos ajustes.

## O que ainda falta

Testes com pessoas e com leitores de tela reais (NVDA, VoiceOver, TalkBack) antes de declarar conformidade.
