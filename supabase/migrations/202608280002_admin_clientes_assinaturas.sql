begin;

create unique index if not exists faturas_assinatura_competencia_unique
    on public.faturas(assinatura_id, competencia)
    where status not in ('cancelada', 'estornada');

create or replace function public.cadastrar_plano(
    p_ator_id uuid,
    p_solucao_nome text,
    p_solucao_slug text,
    p_solucao_descricao text,
    p_plano_nome text,
    p_plano_descricao text,
    p_valor_centavos integer,
    p_periodicidade text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_solucao_id uuid;
    v_plano_id uuid;
begin
    if p_valor_centavos < 0 then
        raise exception 'O valor do plano não pode ser negativo.';
    end if;

    if p_periodicidade not in ('mensal', 'trimestral', 'semestral', 'anual') then
        raise exception 'Periodicidade inválida.';
    end if;

    insert into public.solucoes (slug, nome, descricao, ativo)
    values (
        lower(trim(p_solucao_slug)),
        trim(p_solucao_nome),
        nullif(trim(p_solucao_descricao), ''),
        true
    )
    on conflict (slug) do update set
        nome = excluded.nome,
        descricao = coalesce(excluded.descricao, public.solucoes.descricao),
        ativo = true,
        updated_at = timezone('utc', now())
    returning id into v_solucao_id;

    insert into public.planos (
        solucao_id,
        nome,
        descricao,
        valor_centavos,
        periodicidade,
        ativo
    ) values (
        v_solucao_id,
        trim(p_plano_nome),
        nullif(trim(p_plano_descricao), ''),
        p_valor_centavos,
        p_periodicidade,
        true
    )
    returning id into v_plano_id;

    insert into public.eventos_auditoria (
        ator_id,
        entidade,
        entidade_id,
        acao,
        dados
    ) values (
        p_ator_id,
        'plano',
        v_plano_id,
        'plano.criado',
        jsonb_build_object(
            'solucao_id', v_solucao_id,
            'valor_centavos', p_valor_centavos,
            'periodicidade', p_periodicidade
        )
    );

    return jsonb_build_object(
        'solucao_id', v_solucao_id,
        'plano_id', v_plano_id
    );
end;
$$;

create or replace function public.cadastrar_cliente_com_assinatura(
    p_ator_id uuid,
    p_usuario_id uuid,
    p_nome text,
    p_email text,
    p_telefone text,
    p_empresa text,
    p_plano_id uuid,
    p_inicio_em date,
    p_primeiro_vencimento date,
    p_acesso_url text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_empresa_id uuid;
    v_assinatura_id uuid;
    v_fatura_id uuid;
    v_plano record;
    v_dia_vencimento smallint;
begin
    select
        p.id,
        p.nome,
        p.valor_centavos,
        p.periodicidade,
        s.nome as solucao_nome
    into v_plano
    from public.planos p
    join public.solucoes s on s.id = p.solucao_id
    where p.id = p_plano_id
      and p.ativo = true
      and s.ativo = true;

    if not found then
        raise exception 'Plano ativo não encontrado.';
    end if;

    if p_primeiro_vencimento < p_inicio_em then
        raise exception 'O primeiro vencimento não pode ser anterior ao início.';
    end if;

    v_dia_vencimento := extract(day from p_primeiro_vencimento)::smallint;

    if v_dia_vencimento > 28 then
        raise exception 'O dia de vencimento deve estar entre 1 e 28.';
    end if;

    insert into public.perfis (
        id,
        nome,
        email,
        telefone,
        role,
        status,
        deve_trocar_senha
    ) values (
        p_usuario_id,
        trim(p_nome),
        lower(trim(p_email)),
        nullif(trim(p_telefone), ''),
        'cliente',
        'ativo',
        true
    )
    on conflict (id) do update set
        nome = excluded.nome,
        email = excluded.email,
        telefone = excluded.telefone,
        role = 'cliente',
        status = 'ativo',
        deve_trocar_senha = true,
        updated_at = timezone('utc', now());

    insert into public.empresas_clientes (
        nome_fantasia,
        email_financeiro,
        telefone,
        status
    ) values (
        trim(p_empresa),
        lower(trim(p_email)),
        nullif(trim(p_telefone), ''),
        'ativo'
    ) returning id into v_empresa_id;

    insert into public.usuarios_empresas (
        empresa_id,
        usuario_id,
        papel,
        status
    ) values (
        v_empresa_id,
        p_usuario_id,
        'responsavel',
        'ativo'
    );

    insert into public.assinaturas (
        empresa_id,
        plano_id,
        status,
        inicio_em,
        proximo_vencimento,
        dia_vencimento,
        bloqueio_manual,
        acesso_url
    ) values (
        v_empresa_id,
        p_plano_id,
        'ativa',
        p_inicio_em,
        p_primeiro_vencimento,
        v_dia_vencimento,
        false,
        nullif(trim(p_acesso_url), '')
    ) returning id into v_assinatura_id;

    insert into public.faturas (
        empresa_id,
        assinatura_id,
        descricao,
        competencia,
        valor_centavos,
        vencimento,
        status
    ) values (
        v_empresa_id,
        v_assinatura_id,
        'Assinatura ' || v_plano.solucao_nome || ' — ' || v_plano.nome,
        date_trunc('month', p_primeiro_vencimento)::date,
        v_plano.valor_centavos,
        p_primeiro_vencimento,
        'aberta'
    ) returning id into v_fatura_id;

    insert into public.eventos_auditoria (
        ator_id,
        entidade,
        entidade_id,
        acao,
        dados
    ) values (
        p_ator_id,
        'empresa_cliente',
        v_empresa_id,
        'cliente.assinatura_criada',
        jsonb_build_object(
            'usuario_id', p_usuario_id,
            'assinatura_id', v_assinatura_id,
            'fatura_id', v_fatura_id,
            'plano_id', p_plano_id
        )
    );

    return jsonb_build_object(
        'empresa_id', v_empresa_id,
        'assinatura_id', v_assinatura_id,
        'fatura_id', v_fatura_id
    );
end;
$$;

create or replace function public.alterar_bloqueio_cliente(
    p_ator_id uuid,
    p_empresa_id uuid,
    p_bloqueado boolean,
    p_motivo text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_empresa public.empresas_clientes%rowtype;
begin
    select *
    into v_empresa
    from public.empresas_clientes
    where id = p_empresa_id
    for update;

    if not found then
        raise exception 'Empresa não encontrada.';
    end if;

    if p_bloqueado and nullif(trim(p_motivo), '') is null then
        raise exception 'Informe o motivo do bloqueio.';
    end if;

    update public.empresas_clientes
    set
        status = case when p_bloqueado then 'bloqueado' else 'ativo' end,
        motivo_bloqueio = case when p_bloqueado then trim(p_motivo) else null end,
        bloqueado_em = case when p_bloqueado then timezone('utc', now()) else null end
    where id = p_empresa_id;

    update public.assinaturas
    set
        bloqueio_manual = p_bloqueado,
        motivo_bloqueio = case when p_bloqueado then trim(p_motivo) else null end
    where empresa_id = p_empresa_id
      and status <> 'cancelada';

    insert into public.eventos_auditoria (
        ator_id,
        entidade,
        entidade_id,
        acao,
        dados
    ) values (
        p_ator_id,
        'empresa_cliente',
        p_empresa_id,
        case when p_bloqueado then 'cliente.bloqueado' else 'cliente.desbloqueado' end,
        jsonb_build_object('motivo', nullif(trim(p_motivo), ''))
    );

    return jsonb_build_object(
        'empresa_id', p_empresa_id,
        'bloqueado', p_bloqueado
    );
end;
$$;

create or replace function public.cadastrar_assinatura_empresa(
    p_ator_id uuid,
    p_empresa_id uuid,
    p_plano_id uuid,
    p_inicio_em date,
    p_primeiro_vencimento date,
    p_acesso_url text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_assinatura_id uuid;
    v_fatura_id uuid;
    v_plano record;
    v_dia_vencimento smallint;
begin
    if not exists (
        select 1
        from public.empresas_clientes
        where id = p_empresa_id
    ) then
        raise exception 'Empresa não encontrada.';
    end if;

    if exists (
        select 1
        from public.assinaturas
        where empresa_id = p_empresa_id
          and status in ('teste', 'pendente', 'ativa', 'inadimplente', 'suspensa')
    ) then
        raise exception 'A empresa já possui uma assinatura vigente.';
    end if;

    select
        p.id,
        p.nome,
        p.valor_centavos,
        s.nome as solucao_nome
    into v_plano
    from public.planos p
    join public.solucoes s on s.id = p.solucao_id
    where p.id = p_plano_id
      and p.ativo = true
      and s.ativo = true;

    if not found then
        raise exception 'Plano ativo não encontrado.';
    end if;

    if p_primeiro_vencimento < p_inicio_em then
        raise exception 'O primeiro vencimento não pode ser anterior ao início.';
    end if;

    v_dia_vencimento := extract(day from p_primeiro_vencimento)::smallint;

    if v_dia_vencimento > 28 then
        raise exception 'O dia de vencimento deve estar entre 1 e 28.';
    end if;

    insert into public.assinaturas (
        empresa_id,
        plano_id,
        status,
        inicio_em,
        proximo_vencimento,
        dia_vencimento,
        bloqueio_manual,
        acesso_url
    ) values (
        p_empresa_id,
        p_plano_id,
        'ativa',
        p_inicio_em,
        p_primeiro_vencimento,
        v_dia_vencimento,
        false,
        nullif(trim(p_acesso_url), '')
    ) returning id into v_assinatura_id;

    insert into public.faturas (
        empresa_id,
        assinatura_id,
        descricao,
        competencia,
        valor_centavos,
        vencimento,
        status
    ) values (
        p_empresa_id,
        v_assinatura_id,
        'Assinatura ' || v_plano.solucao_nome || ' — ' || v_plano.nome,
        date_trunc('month', p_primeiro_vencimento)::date,
        v_plano.valor_centavos,
        p_primeiro_vencimento,
        'aberta'
    ) returning id into v_fatura_id;

    insert into public.eventos_auditoria (
        ator_id,
        entidade,
        entidade_id,
        acao,
        dados
    ) values (
        p_ator_id,
        'empresa_cliente',
        p_empresa_id,
        'cliente.assinatura_configurada',
        jsonb_build_object(
            'assinatura_id', v_assinatura_id,
            'fatura_id', v_fatura_id,
            'plano_id', p_plano_id
        )
    );

    return jsonb_build_object(
        'empresa_id', p_empresa_id,
        'assinatura_id', v_assinatura_id,
        'fatura_id', v_fatura_id
    );
end;
$$;

revoke all on function public.cadastrar_plano(uuid, text, text, text, text, text, integer, text) from public;
revoke all on function public.cadastrar_cliente_com_assinatura(uuid, uuid, text, text, text, text, uuid, date, date, text) from public;
revoke all on function public.alterar_bloqueio_cliente(uuid, uuid, boolean, text) from public;
revoke all on function public.cadastrar_assinatura_empresa(uuid, uuid, uuid, date, date, text) from public;

grant execute on function public.cadastrar_plano(uuid, text, text, text, text, text, integer, text) to service_role;
grant execute on function public.cadastrar_cliente_com_assinatura(uuid, uuid, text, text, text, text, uuid, date, date, text) to service_role;
grant execute on function public.alterar_bloqueio_cliente(uuid, uuid, boolean, text) to service_role;
grant execute on function public.cadastrar_assinatura_empresa(uuid, uuid, uuid, date, date, text) to service_role;

commit;
