begin;

-- Este teste procura dois clientes ativos de empresas diferentes e um admin.
-- Todos os valores ficam apenas na transação e são descartados no ROLLBACK.
with pares as (
    select
        primeiro.usuario_id as usuario_a,
        primeiro.empresa_id as empresa_a,
        segundo.usuario_id as usuario_b,
        segundo.empresa_id as empresa_b
    from public.usuarios_empresas primeiro
    join public.perfis perfil_a
      on perfil_a.id = primeiro.usuario_id
     and perfil_a.role = 'cliente'
     and perfil_a.status = 'ativo'
    join public.empresas_clientes empresa_a
      on empresa_a.id = primeiro.empresa_id
     and empresa_a.status <> 'cancelado'
    cross join public.usuarios_empresas segundo
    join public.perfis perfil_b
      on perfil_b.id = segundo.usuario_id
     and perfil_b.role = 'cliente'
     and perfil_b.status = 'ativo'
    join public.empresas_clientes empresa_b
      on empresa_b.id = segundo.empresa_id
     and empresa_b.status <> 'cancelado'
    where primeiro.status = 'ativo'
      and segundo.status = 'ativo'
      and primeiro.empresa_id <> segundo.empresa_id
      and primeiro.usuario_id <> segundo.usuario_id
    order by primeiro.created_at, segundo.created_at
    limit 1
), contexto as (
    select
        pares.*,
        (
            select p.id
            from public.perfis p
            where p.role = 'admin'
              and p.status = 'ativo'
            order by p.created_at
            limit 1
        ) as administrador_id
    from pares
)
select
    set_config('app.rls_usuario_a', usuario_a::text, true),
    set_config('app.rls_empresa_a', empresa_a::text, true),
    set_config('app.rls_usuario_b', usuario_b::text, true),
    set_config('app.rls_empresa_b', empresa_b::text, true),
    set_config('app.rls_admin', administrador_id::text, true)
from contexto;

do $$
begin
    if nullif(current_setting('app.rls_usuario_a', true), '') is null
       or nullif(current_setting('app.rls_usuario_b', true), '') is null then
        raise exception using message =
            'TESTE INTERROMPIDO: cadastre dois clientes ativos de empresas diferentes.';
    end if;

    if nullif(current_setting('app.rls_admin', true), '') is null then
        raise exception using message =
            'TESTE INTERROMPIDO: nenhum administrador ativo foi encontrado.';
    end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- CLIENTE A
-- ---------------------------------------------------------------------------
select set_config(
    'request.jwt.claims',
    jsonb_build_object(
        'sub', current_setting('app.rls_usuario_a'),
        'role', 'authenticated'
    )::text,
    true
);
select set_config(
    'request.jwt.claim.sub',
    current_setting('app.rls_usuario_a'),
    true
);
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;

do $$
declare
    v_usuario_a uuid := current_setting('app.rls_usuario_a')::uuid;
    v_usuario_b uuid := current_setting('app.rls_usuario_b')::uuid;
    v_empresa_a uuid := current_setting('app.rls_empresa_a')::uuid;
    v_empresa_b uuid := current_setting('app.rls_empresa_b')::uuid;
    v_quantidade integer;
begin
    select count(*) into v_quantidade
    from public.perfis
    where id = v_usuario_a;
    if v_quantidade <> 1 then
        raise exception 'CLIENTE A: não conseguiu consultar o próprio perfil.';
    end if;

    select count(*) into v_quantidade
    from public.perfis
    where id = v_usuario_b;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente A acessou o perfil do cliente B.';
    end if;

    select count(*) into v_quantidade
    from public.usuarios_empresas
    where usuario_id = v_usuario_a
      and empresa_id = v_empresa_a;
    if v_quantidade <> 1 then
        raise exception 'CLIENTE A: não conseguiu consultar o próprio vínculo.';
    end if;

    select count(*) into v_quantidade
    from public.usuarios_empresas
    where empresa_id = v_empresa_b;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente A acessou vínculos da empresa B.';
    end if;

    select count(*) into v_quantidade
    from public.empresas_clientes
    where id = v_empresa_a;
    if v_quantidade <> 1 then
        raise exception 'CLIENTE A: não conseguiu consultar a própria empresa.';
    end if;

    select count(*) into v_quantidade
    from public.empresas_clientes
    where id = v_empresa_b;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente A acessou a empresa B.';
    end if;

    select count(*) into v_quantidade
    from public.assinaturas
    where empresa_id = v_empresa_b;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente A acessou assinaturas da empresa B.';
    end if;

    select count(*) into v_quantidade
    from public.faturas
    where empresa_id = v_empresa_b;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente A acessou faturas da empresa B.';
    end if;

    select count(*) into v_quantidade
    from public.eventos_auditoria;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente A acessou eventos administrativos.';
    end if;

    begin
        execute 'select dados_gateway from public.transacoes_pagamento limit 1';
        raise exception 'FALHA DE COLUNA: dados_gateway ficou visível ao cliente A.';
    exception
        when insufficient_privilege then null;
    end;

    begin
        execute 'select count(*) from public.notificacoes_cobranca';
        raise exception 'FALHA DE TABELA: notificações ficaram visíveis ao cliente A.';
    exception
        when insufficient_privilege then null;
    end;

    begin
        execute format(
            'update public.empresas_clientes set nome_fantasia = nome_fantasia where id = %L',
            v_empresa_a
        );
        raise exception 'FALHA DE ESCRITA: cliente A conseguiu alterar a empresa.';
    exception
        when insufficient_privilege then null;
    end;
end;
$$;

-- ---------------------------------------------------------------------------
-- CLIENTE B
-- ---------------------------------------------------------------------------
reset role;
select set_config(
    'request.jwt.claims',
    jsonb_build_object(
        'sub', current_setting('app.rls_usuario_b'),
        'role', 'authenticated'
    )::text,
    true
);
select set_config(
    'request.jwt.claim.sub',
    current_setting('app.rls_usuario_b'),
    true
);
set local role authenticated;

do $$
declare
    v_usuario_a uuid := current_setting('app.rls_usuario_a')::uuid;
    v_usuario_b uuid := current_setting('app.rls_usuario_b')::uuid;
    v_empresa_a uuid := current_setting('app.rls_empresa_a')::uuid;
    v_empresa_b uuid := current_setting('app.rls_empresa_b')::uuid;
    v_quantidade integer;
begin
    select count(*) into v_quantidade
    from public.perfis
    where id = v_usuario_b;
    if v_quantidade <> 1 then
        raise exception 'CLIENTE B: não conseguiu consultar o próprio perfil.';
    end if;

    select count(*) into v_quantidade
    from public.perfis
    where id = v_usuario_a;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente B acessou o perfil do cliente A.';
    end if;

    select count(*) into v_quantidade
    from public.empresas_clientes
    where id = v_empresa_b;
    if v_quantidade <> 1 then
        raise exception 'CLIENTE B: não conseguiu consultar a própria empresa.';
    end if;

    select count(*) into v_quantidade
    from public.empresas_clientes
    where id = v_empresa_a;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente B acessou a empresa A.';
    end if;

    select count(*) into v_quantidade
    from public.assinaturas
    where empresa_id = v_empresa_a;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente B acessou assinaturas da empresa A.';
    end if;

    select count(*) into v_quantidade
    from public.faturas
    where empresa_id = v_empresa_a;
    if v_quantidade <> 0 then
        raise exception 'FALHA RLS: cliente B acessou faturas da empresa A.';
    end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- ADMINISTRADOR
-- ---------------------------------------------------------------------------
reset role;
select set_config(
    'request.jwt.claims',
    jsonb_build_object(
        'sub', current_setting('app.rls_admin'),
        'role', 'authenticated'
    )::text,
    true
);
select set_config(
    'request.jwt.claim.sub',
    current_setting('app.rls_admin'),
    true
);
set local role authenticated;

do $$
declare
    v_empresa_a uuid := current_setting('app.rls_empresa_a')::uuid;
    v_empresa_b uuid := current_setting('app.rls_empresa_b')::uuid;
    v_quantidade integer;
begin
    select count(*) into v_quantidade
    from public.empresas_clientes
    where id in (v_empresa_a, v_empresa_b);
    if v_quantidade <> 2 then
        raise exception 'ADMIN: não conseguiu consultar as duas empresas.';
    end if;

    select count(*) into v_quantidade
    from public.usuarios_empresas
    where empresa_id in (v_empresa_a, v_empresa_b);
    if v_quantidade < 2 then
        raise exception 'ADMIN: não conseguiu consultar os vínculos empresariais.';
    end if;

    perform 1 from public.eventos_auditoria limit 1;
end;
$$;

-- ---------------------------------------------------------------------------
-- USUÁRIO NÃO AUTENTICADO
-- ---------------------------------------------------------------------------
reset role;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select set_config('request.jwt.claim.sub', '', true);
set local role anon;

do $$
begin
    begin
        execute 'select count(*) from public.empresas_clientes';
        raise exception 'FALHA ANON: empresas_clientes ficou acessível sem login.';
    exception
        when insufficient_privilege then null;
    end;

    begin
        execute 'select count(*) from public.faturas';
        raise exception 'FALHA ANON: faturas ficou acessível sem login.';
    exception
        when insufficient_privilege then null;
    end;
end;
$$;

reset role;

select
    'TESTES_RLS_APROVADOS' as resultado,
    current_setting('app.rls_usuario_a')::uuid as cliente_a,
    current_setting('app.rls_usuario_b')::uuid as cliente_b,
    current_setting('app.rls_admin')::uuid as administrador;

rollback;
