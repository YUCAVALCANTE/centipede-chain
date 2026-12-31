# Segurança

Encontrou uma falha? Não abra uma issue pública. Use **Security → Report a vulnerability** neste repositório no GitHub (aviso privado).

## O que o jogo faz para se proteger

- **Conta a partir da segunda missão.** A primeira missão é livre; o progresso fica no navegador (localStorage). Quem entra (Google ou GitHub, pela conta Code Fauna no Supabase) guarda só o progresso deste jogo, numa tabela em que cada pessoa só lê e grava a própria linha (regras em `supabase/esquema.sql`). A chave no código é a pública (publishable); nunca a service_role.
- **Métricas anônimas e opcionais**, sem nome, conta ou o que a pessoa digita; nada sai com "Não rastrear" ligado nem em localhost.
- **Content Security Policy** em todas as páginas; no jogo, nenhum script e nenhum estilo inline. As únicas conexões externas são a do Supabase e a do contador de visitas.
- **Texto da pessoa** (nome no certificado, mensagens das bancadas) entra na tela só por `textContent`.
- **Fontes locais**, sem chamadas a serviços de terceiros.
- **CI só de leitura** (`permissions: contents: read`), com a action de checkout fixada por hash e sem credenciais persistidas.
- **Branch main protegida** por ruleset (`docs/github/ruleset-centipede-chain.json`): PR obrigatório, check `conteudo` verde, sem force push e sem exclusão.

## O que o jogo não é

A impressão digital de quatro sinais do jogo (FNV-1a de 32 bits dobrada para 16) é didática: serve para ver o efeito, nunca para proteger algo. O jogo não mexe com dinheiro, carteira ou chave de verdade, e nunca pede palavras de recuperação.
