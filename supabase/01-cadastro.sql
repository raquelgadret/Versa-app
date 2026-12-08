-- VERSA · cadastro, dados na nuvem e lista de usuárias
-- Cole tudo no Supabase em: SQL Editor > New query > Run

-- 1) Perfil de cada usuária (um por conta)
create table if not exists public.perfis (
  id uuid primary key references auth.users on delete cascade,
  nome text,
  email text,
  criado_em timestamptz not null default now(),
  ultimo_acesso timestamptz,
  consentimento_em timestamptz,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.perfis enable row level security;

drop policy if exists "perfis: ver o proprio" on public.perfis;
drop policy if exists "perfis: criar o proprio" on public.perfis;
drop policy if exists "perfis: editar o proprio" on public.perfis;
create policy "perfis: ver o proprio" on public.perfis for select to authenticated using ((select auth.uid()) = id);
create policy "perfis: criar o proprio" on public.perfis for insert to authenticated with check ((select auth.uid()) = id);
create policy "perfis: editar o proprio" on public.perfis for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- 2) Cria o perfil sozinho quando alguém se cadastra
create or replace function public.versa_novo_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, email)
  values (new.id, new.raw_user_meta_data ->> 'nome', new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists versa_ao_cadastrar on auth.users;
create trigger versa_ao_cadastrar after insert on auth.users
for each row execute function public.versa_novo_perfil();

-- 3) Lista de usuárias para a Raquel (só aparece no painel, nunca no app)
create or replace view public.painel_usuarias with (security_invoker = true) as
  select nome, email, criado_em as cadastro, ultimo_acesso,
         (dados -> 'av' ->> 'profissao') as profissao,
         (dados -> 'av' -> 'objetivos') as objetivos
  from public.perfis
  order by criado_em desc;
revoke all on public.painel_usuarias from anon, authenticated;
