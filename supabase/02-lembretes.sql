-- VERSA · lembretes com o app fechado e exclusão de conta
-- Cole tudo no Supabase em: SQL Editor > New query > Run

-- 1) Celulares que aceitaram receber avisos
create table if not exists public.push_inscricoes (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  p256dh text not null,
  auth text not null,
  criado_em timestamptz not null default now()
);
alter table public.push_inscricoes enable row level security;
drop policy if exists "push: so a propria" on public.push_inscricoes;
create policy "push: so a propria" on public.push_inscricoes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 2) Lembretes marcados (15 min antes de cada compromisso)
create table if not exists public.lembretes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  quando timestamptz not null,
  titulo text not null,
  corpo text,
  tag text,
  enviado boolean not null default false
);
create index if not exists lembretes_pendentes on public.lembretes (quando) where not enviado;
alter table public.lembretes enable row level security;
drop policy if exists "lembretes: so os proprios" on public.lembretes;
create policy "lembretes: so os proprios" on public.lembretes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 3) Chaves dos avisos (criadas sozinhas pelo servidor; ninguém vê pelo app)
create table if not exists public.push_config (
  id int primary key,
  publica text not null,
  privada text not null
);
alter table public.push_config enable row level security;
revoke all on public.push_config from anon, authenticated;

-- 4) Relógio: a cada minuto, manda os avisos que chegaram na hora
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
select cron.schedule('versa-lembretes', '* * * * *', $$
  select net.http_post(
    url := 'https://fycvdrpvwgnbueavkjzc.supabase.co/functions/v1/versa-lembretes',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  );
$$);

-- 5) Excluir minha conta: a própria usuária apaga a conta e tudo o que é dela
create or replace function public.versa_excluir_conta()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.versa_excluir_conta() from public, anon;
grant execute on function public.versa_excluir_conta() to authenticated;
