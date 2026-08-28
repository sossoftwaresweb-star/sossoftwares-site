begin;

create or replace function public.processar_pagamento_mercado_pago(
    p_fatura_id uuid,
    p_gateway_pagamento_id text,
    p_valor_centavos integer,
    p_status text,
    p_metodo text,
    p_pago_em timestamptz,
    p_dados_gateway jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_fatura public.faturas%rowtype;
    v_fatura_status_anterior text;
    v_fatura_status_atual text;
    v_transacao_id uuid;
    v_transacao_fatura_id uuid;
    v_transacao_status_anterior text;
begin
    if nullif(trim(p_gateway_pagamento_id), '') is null then
        raise exception 'ID de pagamento inválido.';
    end if;

    if p_valor_centavos is null or p_valor_centavos <= 0 then
        raise exception 'Valor de pagamento inválido.';
    end if;

    if p_status not in (
        'pendente',
        'aprovada',
        'recusada',
        'estornada',
        'cancelada'
    ) then
        raise exception 'Status de pagamento inválido.';
    end if;

    select *
    into v_fatura
    from public.faturas
    where id = p_fatura_id
    for update;

    if not found then
        raise exception 'Fatura não encontrada.';
    end if;

    if v_fatura.gateway <> 'mercado_pago' then
        raise exception 'Fatura não vinculada ao Mercado Pago.';
    end if;

    if v_fatura.valor_centavos <> p_valor_centavos then
        raise exception 'Valor do pagamento difere da fatura.';
    end if;

    v_fatura_status_anterior := v_fatura.status;

    select id, fatura_id, status
    into v_transacao_id, v_transacao_fatura_id, v_transacao_status_anterior
    from public.transacoes_pagamento
    where gateway = 'mercado_pago'
      and gateway_pagamento_id = trim(p_gateway_pagamento_id)
    for update;

    if found and v_transacao_fatura_id <> p_fatura_id then
        raise exception 'Pagamento já vinculado a outra fatura.';
    end if;

    if v_transacao_id is null then
        insert into public.transacoes_pagamento (
            fatura_id,
            valor_centavos,
            status,
            metodo,
            gateway,
            gateway_pagamento_id,
            pago_em,
            dados_gateway
        ) values (
            p_fatura_id,
            p_valor_centavos,
            p_status,
            nullif(trim(p_metodo), ''),
            'mercado_pago',
            trim(p_gateway_pagamento_id),
            case when p_status = 'aprovada' then p_pago_em else null end,
            coalesce(p_dados_gateway, '{}'::jsonb)
        )
        returning id into v_transacao_id;
    else
        update public.transacoes_pagamento
        set status = p_status,
            metodo = coalesce(
                nullif(trim(p_metodo), ''),
                metodo
            ),
            pago_em = case
                when p_status = 'aprovada' then coalesce(
                    p_pago_em,
                    pago_em
                )
                else pago_em
            end,
            dados_gateway = coalesce(p_dados_gateway, '{}'::jsonb),
            updated_at = timezone('utc', now())
        where id = v_transacao_id;
    end if;

    if p_status = 'aprovada' and v_fatura.status <> 'estornada' then
        update public.faturas
        set status = 'paga',
            paga_em = coalesce(p_pago_em, paga_em, timezone('utc', now())),
            updated_at = timezone('utc', now())
        where id = p_fatura_id;
    elsif p_status = 'estornada' then
        update public.faturas
        set status = 'estornada',
            updated_at = timezone('utc', now())
        where id = p_fatura_id;
    end if;

    select status
    into v_fatura_status_atual
    from public.faturas
    where id = p_fatura_id;

    if v_transacao_status_anterior is distinct from p_status
       or v_fatura_status_anterior is distinct from v_fatura_status_atual then
        insert into public.eventos_auditoria (
            ator_id,
            entidade,
            entidade_id,
            acao,
            dados
        ) values (
            null,
            'fatura',
            p_fatura_id,
            'fatura.pagamento_processado',
            jsonb_build_object(
                'gateway', 'mercado_pago',
                'pagamento_id', trim(p_gateway_pagamento_id),
                'status_pagamento', p_status,
                'status_fatura_anterior', v_fatura_status_anterior,
                'status_fatura_atual', v_fatura_status_atual
            )
        );
    end if;

    return jsonb_build_object(
        'fatura_id', p_fatura_id,
        'transacao_id', v_transacao_id,
        'status_fatura', v_fatura_status_atual,
        'status_pagamento', p_status
    );
end;
$$;

revoke all on function public.processar_pagamento_mercado_pago(
    uuid,
    text,
    integer,
    text,
    text,
    timestamptz,
    jsonb
) from public, anon, authenticated;

grant execute on function public.processar_pagamento_mercado_pago(
    uuid,
    text,
    integer,
    text,
    text,
    timestamptz,
    jsonb
) to service_role;

notify pgrst, 'reload schema';

commit;
