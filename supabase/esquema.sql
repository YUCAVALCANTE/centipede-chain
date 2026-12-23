-- Centipede.chain: tabela do progresso na nuvem, no mesmo projeto Supabase dos outros jogos da Code Fauna
-- (a conta é a mesma; cada jogo guarda o próprio progresso numa tabela).
-- Rode no SQL Editor do Supabase (New query -> cole -> Run). Pode rodar de novo sem problema.

------------------------------------------------------------------------------------------
-- 1. Progresso de quem entra com Google, GitHub ou Microsoft (cada pessoa só lê e grava a própria linha)
------------------------------------------------------------------------------------------
create table if not exists public.progresso_chain (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  dados      jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);
-- limite de tamanho: o progresso das lições, com previsões, erros recentes e revisão, cabe com folga em 200 KB
alter table public.progresso_chain drop constraint if exists progresso_chain_tamanho;
alter table public.progresso_chain add constraint progresso_chain_tamanho check (pg_column_size(dados) < 200000);

-- o projeto não dá permissão automática a tabela nova: o grant é explícito, além das regras de linha
grant select, insert, update, delete on public.progresso_chain to authenticated;
alter table public.progresso_chain enable row level security;

drop policy if exists "ler o proprio progresso" on public.progresso_chain;
create policy "ler o proprio progresso" on public.progresso_chain
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "criar o proprio progresso" on public.progresso_chain;
create policy "criar o proprio progresso" on public.progresso_chain
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "atualizar o proprio progresso" on public.progresso_chain;
create policy "atualizar o proprio progresso" on public.progresso_chain
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "apagar o proprio progresso" on public.progresso_chain;
create policy "apagar o proprio progresso" on public.progresso_chain
  for delete to authenticated using (auth.uid() = user_id);

------------------------------------------------------------------------------------------
-- 2. Apagar a própria conta: a mesma função dos outros jogos (idêntica, pode rodar de novo).
--    O progresso de todos os jogos e os certificados somem junto (on delete cascade).
------------------------------------------------------------------------------------------
create or replace function public.apagar_minha_conta()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'é preciso estar logado';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;

------------------------------------------------------------------------------------------
-- 3. Certificado com código (base comum do hub, docs/certificados.md). As tabelas e funções já existem
--    (code-fauna-tudo.sql). O Centipede.chain guarda as lições como objeto { id: { concluida: true, ... } }
--    em dados.licoes; o curso fecha com as 40 lições e os 10 desafios dos 10 mundos. Ao acrescentar lições, suba o mínimo.
------------------------------------------------------------------------------------------
-- O check de certificado_cursos.tabela (code-fauna-tudo.sql) só aceita tabelas conhecidas; recria com progresso_chain.
-- Lista conhecida + tabelas já cadastradas: rodar este esquema depois do de outro jogo novo nunca derruba a linha dele.
do $$
declare lista text;
begin
  select string_agg(quote_literal(t), ', ' order by t) into lista from (
    select unnest(array['progresso', 'progresso_web', 'progresso_sepia', 'progresso_rs', 'progresso_sql', 'progresso_flow',
                        'progresso_sec', 'progresso_net', 'progresso_sh', 'progresso_math', 'progresso_ux', 'progresso_stat',
                        'progresso_alg', 'progresso_sys', 'progresso_money', 'progresso_fin', 'progresso_sheet', 'progresso_bi', 'progresso_chain']) as t
    union select tabela from public.certificado_cursos) x;
  alter table public.certificado_cursos drop constraint if exists certificado_cursos_tabela_check;
  execute format('alter table public.certificado_cursos add constraint certificado_cursos_tabela_check check (tabela in (%s))', lista);
end $$;
insert into public.certificado_cursos (jogo, sigla, curso_pt, curso_en, tabela, chave, campo_ok, minimo)
values ('chain', 'CCH', 'Centipede.chain · Blockchain explicada', 'Centipede.chain · Blockchain explained', 'progresso_chain', 'licoes', 'concluida', 50)
on conflict (jogo) do update set curso_pt = excluded.curso_pt, curso_en = excluded.curso_en,
  tabela = excluded.tabela, chave = excluded.chave, campo_ok = excluded.campo_ok, minimo = excluded.minimo;

------------------------------------------------------------------------------------------
-- 4. Métricas anônimas: a tabela eventos (code-fauna-tudo.sql) passa a aceitar jogo = 'chain', mantendo os jogos que já existem.
--    Nunca se grava o que a pessoa digita, só eventos (lição aberta, passo concluído, erro de tipo X).
------------------------------------------------------------------------------------------
do $$
declare lista text;
begin
  select string_agg(quote_literal(j), ', ' order by j) into lista from (
    select unnest(array['py', 'web', 'lab', 'rs', 'sql', 'flow', 'sec', 'net', 'sh', 'math', 'ux', 'stat', 'alg', 'sys', 'money', 'fin', 'sheet', 'bi', 'chain']) as j
    union select distinct jogo from public.eventos) x;
  alter table public.eventos drop constraint if exists eventos_jogo;
  alter table public.eventos drop constraint if exists eventos_jogo_check;
  execute format('alter table public.eventos add constraint eventos_jogo check (jogo in (%s))', lista);
end $$;
