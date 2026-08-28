begin;

create or replace function public.registrar_preferencia_mercado_pago(
    p_ator_id uuid,
    p_fatura_id uuid,
    p_preferencia_id text,
    p_url_pagamento text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_fatura public.faturas%rowtype;
begin
    if nullif(trim(p_preferencia_id), '') is null then
        raise exception 'Preferência do Mercado Pago inválida.';
    end if;

    if nullif(trim(p_url_pagamento), '') is null then
        raise exception 'URL de pagamento inválida.';
    end if;

    select *
    into v_fatura
    from public.faturas
    where id = p_fatura_id
    for update;

    if not found then
        raise exception 'Fatura não encontrada.';
    end if;

    if not exists (
        select 1
        from public.perfis p
        join public.usuarios_empresas ue
          on ue.usuario_id = p.id
         and ue.empresa_id = v_fatura.empresa_id
         and ue.status = 'ativo'
        where p.id = p_ator_id
          and p.role = 'cliente'
          and p.status = 'ativo'
    ) then
        raise exception 'Usuário sem acesso à fatura.';
    end if;

    if v_fatura.status not in ('aberta', 'vencida') then
        raise exception 'Fatura indisponível para pagamento.';
    end if;

    if v_fatura.gateway is not null
       and v_fatura.gateway <> 'mercado_pago' then
        raise exception 'Fatura vinculada a outro gateway.';
    end if;

    if v_fatura.gateway_fatura_id is not null
       and v_fatura.url_pagamento is not null then
        return jsonb_build_object(
            'preferencia_id', v_fatura.gateway_fatura_id,
            'url_pagamento', v_fatura.url_pagamento
        );
    end if;

    update public.faturas
    set gateway = 'mercado_pago',
        gateway_fatura_id = trim(p_preferencia_id),
        url_pagamento = trim(p_url_pagamento),
        updated_at = timezone('utc', now())
    where id = p_fatura_id;

    insert into public.eventos_auditoria (
        ator_id,
        entidade,
        entidade_id,
        acao,
        dados
    ) values (
        p_ator_id,
        'fatura',
        p_fatura_id,
        'fatura.checkout_criado',
        jsonb_build_object(
            'gateway', 'mercado_pago',
            'preferencia_id', trim(p_preferencia_id)
        )
    );

    return jsonb_build_object(
        'preferencia_id', trim(p_preferencia_id),
        'url_pagamento', trim(p_url_pagamento)
    );
end;
$$;

revoke all on function public.registrar_preferencia_mercado_pago(
    uuid,
    uuid,
    text,
    text
) from public, anon, authenticated;

grant execute on function public.registrar_preferencia_mercado_pago(
    uuid,
    uuid,
    text,
    text
) to service_role;

notify pgrst, 'reload schema';

commit;
