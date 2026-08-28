begin;

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = timezone('utc', now());
    return new;
end;
$$;

create table if not exists public.perfis (
    id uuid primary key references auth.users(id) on delete cascade,
    nome text,
    email text,
    telefone text,
    role text not null default 'cliente',
    status text not null default 'ativo',
    deve_trocar_senha boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

alter table public.perfis add column if not exists nome text;
alter table public.perfis add column if not exists email text;
alter table public.perfis add column if not exists telefone text;
alter table public.perfis add column if not exists role text default 'cliente';
alter table public.perfis add column if not exists status text default 'ativo';
alter table public.perfis add column if not exists deve_trocar_senha boolean default true;
alter table public.perfis add column if not exists created_at timestamptz default timezone('utc', now());
alter table public.perfis add column if not exists updated_at timestamptz default timezone('utc', now());

update public.perfis
set role = case
    when lower(coalesce(role, '')) in ('admin', 'administrador') then 'admin'
    else 'cliente'
end;

update public.perfis set status = 'ativo' where status is null;
update public.perfis set deve_trocar_senha = true where deve_trocar_senha is null;

alter table public.perfis alter column role set default 'cliente';
alter table public.perfis alter column role set not null;
alter table public.perfis alter column status set default 'ativo';
alter table public.perfis alter column status set not null;
alter table public.perfis alter column deve_trocar_senha set default true;
alter table public.perfis alter column deve_trocar_senha set not null;

do $$
begin
    if not exists (
        select 1 from pg_constraint
        where conname = 'perfis_role_check'
          and conrelid = 'public.perfis'::regclass
    ) then
        alter table public.perfis
            add constraint perfis_role_check check (role in ('admin', 'cliente'));
    end if;

    if not exists (
        select 1 from pg_constraint
        where conname = 'perfis_status_check'
          and conrelid = 'public.perfis'::regclass
    ) then
        alter table public.perfis
            add constraint perfis_status_check check (status in ('ativo', 'inativo'));
    end if;
end;
$$;

create table if not exists public.empresas_clientes (
    id uuid primary key default gen_random_uuid(),
    nome_fantasia text not null,
    razao_social text,
    documento text,
    email_financeiro text not null,
    telefone text,
    status text not null default 'ativo'
        check (status in ('ativo', 'bloqueado', 'cancelado')),
    motivo_bloqueio text,
    bloqueado_em timestamptz,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists empresas_clientes_documento_unique
    on public.empresas_clientes(documento)
    where documento is not null;

create table if not exists public.usuarios_empresas (
    empresa_id uuid not null references public.empresas_clientes(id) on delete cascade,
    usuario_id uuid not null references public.perfis(id) on delete cascade,
    papel text not null default 'responsavel'
        check (papel in ('responsavel', 'membro')),
    status text not null default 'ativo'
        check (status in ('ativo', 'inativo')),
    created_at timestamptz not null default timezone('utc', now()),
    primary key (empresa_id, usuario_id)
);

create index if not exists usuarios_empresas_usuario_idx
    on public.usuarios_empresas(usuario_id, status);

create table if not exists public.solucoes (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique,
    nome text not null,
    descricao text,
    ativo boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.planos (
    id uuid primary key default gen_random_uuid(),
    solucao_id uuid not null references public.solucoes(id) on delete restrict,
    nome text not null,
    descricao text,
    valor_centavos integer not null check (valor_centavos >= 0),
    periodicidade text not null default 'mensal'
        check (periodicidade in ('mensal', 'trimestral', 'semestral', 'anual')),
    ativo boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique (solucao_id, nome)
);

create index if not exists planos_solucao_idx on public.planos(solucao_id);

create table if not exists public.assinaturas (
    id uuid primary key default gen_random_uuid(),
    empresa_id uuid not null references public.empresas_clientes(id) on delete restrict,
    plano_id uuid not null references public.planos(id) on delete restrict,
    status text not null default 'pendente'
        check (status in ('teste', 'pendente', 'ativa', 'inadimplente', 'suspensa', 'cancelada')),
    inicio_em date not null default current_date,
    proximo_vencimento date,
    dia_vencimento smallint check (dia_vencimento between 1 and 28),
    tolerancia_dias smallint not null default 3 check (tolerancia_dias between 0 and 30),
    bloqueio_manual boolean not null default false,
    motivo_bloqueio text,
    acesso_url text,
    gateway text,
    gateway_assinatura_id text,
    cancelada_em timestamptz,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists assinaturas_empresa_idx
    on public.assinaturas(empresa_id, status);
create index if not exists assinaturas_vencimento_idx
    on public.assinaturas(proximo_vencimento)
    where status in ('ativa', 'inadimplente', 'pendente');
create unique index if not exists assinaturas_gateway_unique
    on public.assinaturas(gateway, gateway_assinatura_id)
    where gateway_assinatura_id is not null;

create table if not exists public.faturas (
    id uuid primary key default gen_random_uuid(),
    empresa_id uuid not null references public.empresas_clientes(id) on delete restrict,
    assinatura_id uuid not null references public.assinaturas(id) on delete restrict,
    descricao text not null,
    competencia date not null,
    valor_centavos integer not null check (valor_centavos >= 0),
    vencimento date not null,
    status text not null default 'aberta'
        check (status in ('rascunho', 'aberta', 'paga', 'vencida', 'cancelada', 'estornada')),
    gateway text,
    gateway_fatura_id text,
    url_pagamento text,
    url_documento text,
    paga_em timestamptz,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists faturas_empresa_idx
    on public.faturas(empresa_id, vencimento desc);
create index if not exists faturas_assinatura_idx
    on public.faturas(assinatura_id, vencimento desc);
create unique index if not exists faturas_gateway_unique
    on public.faturas(gateway, gateway_fatura_id)
    where gateway_fatura_id is not null;

create table if not exists public.transacoes_pagamento (
    id uuid primary key default gen_random_uuid(),
    fatura_id uuid not null references public.faturas(id) on delete restrict,
    valor_centavos integer not null check (valor_centavos > 0),
    status text not null
        check (status in ('pendente', 'aprovada', 'recusada', 'estornada', 'cancelada')),
    metodo text,
    gateway text not null,
    gateway_pagamento_id text not null,
    pago_em timestamptz,
    dados_gateway jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique (gateway, gateway_pagamento_id)
);

create index if not exists transacoes_fatura_idx
    on public.transacoes_pagamento(fatura_id, created_at desc);

create table if not exists public.eventos_auditoria (
    id bigint generated always as identity primary key,
    ator_id uuid references public.perfis(id) on delete set null,
    entidade text not null,
    entidade_id uuid,
    acao text not null,
    dados jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default timezone('utc', now())
);

create index if not exists eventos_auditoria_entidade_idx
    on public.eventos_auditoria(entidade, entidade_id, created_at desc);
create index if not exists eventos_auditoria_ator_idx
    on public.eventos_auditoria(ator_id, created_at desc);

create or replace function public.usuario_e_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.perfis p
        where p.id = (select auth.uid())
          and p.role = 'admin'
          and p.status = 'ativo'
    );
$$;

create or replace function public.usuario_pertence_empresa(p_empresa_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.usuarios_empresas ue
        join public.perfis p on p.id = ue.usuario_id
        where ue.empresa_id = p_empresa_id
          and ue.usuario_id = (select auth.uid())
          and ue.status = 'ativo'
          and p.status = 'ativo'
    );
$$;

create or replace function public.cadastrar_cliente_inicial(
    p_usuario_id uuid,
    p_nome text,
    p_email text,
    p_telefone text,
    p_empresa text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_empresa_id uuid;
begin
    insert into public.perfis (
        id, nome, email, telefone, role, status, deve_trocar_senha
    ) values (
        p_usuario_id, p_nome, lower(p_email), p_telefone,
        'cliente', 'ativo', true
    )
    on conflict (id) do update set
        nome = excluded.nome,
        email = excluded.email,
        telefone = excluded.telefone,
        updated_at = timezone('utc', now());

    insert into public.empresas_clientes (
        nome_fantasia, email_financeiro, telefone
    ) values (
        p_empresa, lower(p_email), p_telefone
    ) returning id into v_empresa_id;

    insert into public.usuarios_empresas (
        empresa_id, usuario_id, papel, status
    ) values (
        v_empresa_id, p_usuario_id, 'responsavel', 'ativo'
    );

    return v_empresa_id;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.perfis (id, nome, email, role, status)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'nome', split_part(new.email, '@', 1)),
        lower(new.email),
        'cliente',
        'ativo'
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

do $$
declare
    table_name text;
begin
    foreach table_name in array array[
        'perfis', 'empresas_clientes', 'solucoes', 'planos',
        'assinaturas', 'faturas', 'transacoes_pagamento'
    ] loop
        execute format('drop trigger if exists set_updated_at on public.%I', table_name);
        execute format(
            'create trigger set_updated_at before update on public.%I '
            'for each row execute procedure public.set_updated_at()',
            table_name
        );
    end loop;
end;
$$;

alter table public.perfis enable row level security;
alter table public.empresas_clientes enable row level security;
alter table public.usuarios_empresas enable row level security;
alter table public.solucoes enable row level security;
alter table public.planos enable row level security;
alter table public.assinaturas enable row level security;
alter table public.faturas enable row level security;
alter table public.transacoes_pagamento enable row level security;
alter table public.eventos_auditoria enable row level security;

revoke all on table public.perfis from anon, authenticated;
revoke all on table public.empresas_clientes from anon, authenticated;
revoke all on table public.usuarios_empresas from anon, authenticated;
revoke all on table public.solucoes from anon, authenticated;
revoke all on table public.planos from anon, authenticated;
revoke all on table public.assinaturas from anon, authenticated;
revoke all on table public.faturas from anon, authenticated;
revoke all on table public.transacoes_pagamento from anon, authenticated;
revoke all on table public.eventos_auditoria from anon, authenticated;

grant select on table public.perfis to authenticated;
grant select on table public.empresas_clientes to authenticated;
grant select on table public.usuarios_empresas to authenticated;
grant select on table public.solucoes to authenticated;
grant select on table public.planos to authenticated;
grant select on table public.assinaturas to authenticated;
grant select on table public.faturas to authenticated;
grant select on table public.transacoes_pagamento to authenticated;
grant select on table public.eventos_auditoria to authenticated;

grant all on table public.perfis to service_role;
grant all on table public.empresas_clientes to service_role;
grant all on table public.usuarios_empresas to service_role;
grant all on table public.solucoes to service_role;
grant all on table public.planos to service_role;
grant all on table public.assinaturas to service_role;
grant all on table public.faturas to service_role;
grant all on table public.transacoes_pagamento to service_role;
grant all on table public.eventos_auditoria to service_role;
grant usage, select on sequence public.eventos_auditoria_id_seq to service_role;

revoke all on function public.usuario_e_admin() from public;
revoke all on function public.usuario_pertence_empresa(uuid) from public;
revoke all on function public.cadastrar_cliente_inicial(uuid, text, text, text, text) from public;
grant execute on function public.usuario_e_admin() to authenticated;
grant execute on function public.usuario_pertence_empresa(uuid) to authenticated;
grant execute on function public.cadastrar_cliente_inicial(uuid, text, text, text, text) to service_role;

drop policy if exists perfis_select_proprio_ou_admin on public.perfis;
create policy perfis_select_proprio_ou_admin
on public.perfis for select to authenticated
using ((select auth.uid()) = id or (select public.usuario_e_admin()));

drop policy if exists empresas_select_membro_ou_admin on public.empresas_clientes;
create policy empresas_select_membro_ou_admin
on public.empresas_clientes for select to authenticated
using (
    (select public.usuario_e_admin())
    or (select public.usuario_pertence_empresa(id))
);

drop policy if exists usuarios_empresas_select_membro_ou_admin on public.usuarios_empresas;
create policy usuarios_empresas_select_membro_ou_admin
on public.usuarios_empresas for select to authenticated
using (
    (select public.usuario_e_admin())
    or (select public.usuario_pertence_empresa(empresa_id))
);

drop policy if exists solucoes_select_autenticado on public.solucoes;
create policy solucoes_select_autenticado
on public.solucoes for select to authenticated
using (ativo or (select public.usuario_e_admin()));

drop policy if exists planos_select_autenticado on public.planos;
create policy planos_select_autenticado
on public.planos for select to authenticated
using (ativo or (select public.usuario_e_admin()));

drop policy if exists assinaturas_select_membro_ou_admin on public.assinaturas;
create policy assinaturas_select_membro_ou_admin
on public.assinaturas for select to authenticated
using (
    (select public.usuario_e_admin())
    or (select public.usuario_pertence_empresa(empresa_id))
);

drop policy if exists faturas_select_membro_ou_admin on public.faturas;
create policy faturas_select_membro_ou_admin
on public.faturas for select to authenticated
using (
    (select public.usuario_e_admin())
    or (select public.usuario_pertence_empresa(empresa_id))
);

drop policy if exists transacoes_select_membro_ou_admin on public.transacoes_pagamento;
create policy transacoes_select_membro_ou_admin
on public.transacoes_pagamento for select to authenticated
using (
    (select public.usuario_e_admin())
    or exists (
        select 1
        from public.faturas f
        where f.id = transacoes_pagamento.fatura_id
          and (select public.usuario_pertence_empresa(f.empresa_id))
    )
);

drop policy if exists auditoria_select_admin on public.eventos_auditoria;
create policy auditoria_select_admin
on public.eventos_auditoria for select to authenticated
using ((select public.usuario_e_admin()));

commit;
