begin;

create or replace function public.processar_inadimplencia(
    p_referencia date,
    p_ator_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_assinatura record;
    v_faturas_vencidas integer := 0;
    v_assinaturas_inadimplentes integer := 0;
    v_assinaturas_regularizadas integer := 0;
    v_acessos_bloqueados integer := 0;
    v_em_tolerancia integer := 0;
begin
    p_referencia := coalesce(p_referencia, current_date);

    if p_ator_id is not null and not exists (
        select 1
        from public.perfis p
        where p.id = p_ator_id
          and p.role = 'admin'
          and p.status = 'ativo'
    ) then
        raise exception 'Administrador inválido.';
    end if;

    if not pg_try_advisory_xact_lock(72401, 2) then
        return jsonb_build_object(
            'executado', false,
            'motivo', 'processamento_em_andamento',
            'referencia', p_referencia,
            'faturas_vencidas', 0,
            'assinaturas_inadimplentes', 0,
            'assinaturas_regularizadas', 0,
            'acessos_bloqueados', 0,
            'em_tolerancia', 0
        );
    end if;

    with faturas_atualizadas as (
        update public.faturas f
        set status = 'vencida',
            updated_at = timezone('utc', now())
        where f.status = 'aberta'
          and f.vencimento < p_referencia
        returning f.id, f.assinatura_id, f.empresa_id, f.vencimento
    ), eventos_criados as (
        insert into public.eventos_auditoria (
            ator_id,
            entidade,
            entidade_id,
            acao,
            dados
        )
        select
            p_ator_id,
            'fatura',
            f.id,
            'fatura.marcada_vencida',
            jsonb_build_object(
                'assinatura_id', f.assinatura_id,
                'empresa_id', f.empresa_id,
                'vencimento', f.vencimento,
                'referencia', p_referencia,
                'origem', case
                    when p_ator_id is null then 'cron'
                    else 'administrador'
                end
            )
        from faturas_atualizadas f
        returning 1
    )
    select count(*)::integer
    into v_faturas_vencidas
    from eventos_criados;

    for v_assinatura in
        select
            a.id,
            a.empresa_id,
            a.status,
            a.tolerancia_dias,
            a.bloqueio_manual,
            vencidas.vencimento_mais_antigo
        from public.assinaturas a
        join lateral (
            select min(f.vencimento) as vencimento_mais_antigo
            from public.faturas f
            where f.assinatura_id = a.id
              and f.status = 'vencida'
        ) vencidas on vencidas.vencimento_mais_antigo is not null
        where a.status in ('ativa', 'pendente', 'inadimplente')
        order by vencidas.vencimento_mais_antigo, a.id
        for update of a skip locked
    loop
        if v_assinatura.status <> 'inadimplente' then
            update public.assinaturas
            set status = 'inadimplente',
                motivo_bloqueio = case
                    when bloqueio_manual then motivo_bloqueio
                    else 'Pagamento em atraso.'
                end,
                updated_at = timezone('utc', now())
            where id = v_assinatura.id;

            v_assinaturas_inadimplentes :=
                v_assinaturas_inadimplentes + 1;

            insert into public.eventos_auditoria (
                ator_id,
                entidade,
                entidade_id,
                acao,
                dados
            ) values (
                p_ator_id,
                'assinatura',
                v_assinatura.id,
                'assinatura.inadimplente',
                jsonb_build_object(
                    'empresa_id', v_assinatura.empresa_id,
                    'vencimento_mais_antigo',
                        v_assinatura.vencimento_mais_antigo,
                    'tolerancia_dias', v_assinatura.tolerancia_dias
                )
            );
        end if;

        if p_referencia > (
            v_assinatura.vencimento_mais_antigo +
            v_assinatura.tolerancia_dias
        ) then
            v_acessos_bloqueados := v_acessos_bloqueados + 1;
        else
            v_em_tolerancia := v_em_tolerancia + 1;
        end if;
    end loop;

    for v_assinatura in
        select a.id, a.empresa_id, a.bloqueio_manual
        from public.assinaturas a
        where a.status = 'inadimplente'
          and not exists (
              select 1
              from public.faturas f
              where f.assinatura_id = a.id
                and f.status = 'vencida'
          )
        order by a.id
        for update of a skip locked
    loop
        update public.assinaturas
        set status = 'ativa',
            motivo_bloqueio = case
                when bloqueio_manual then motivo_bloqueio
                else null
            end,
            updated_at = timezone('utc', now())
        where id = v_assinatura.id;

        v_assinaturas_regularizadas := v_assinaturas_regularizadas + 1;

        insert into public.eventos_auditoria (
            ator_id,
            entidade,
            entidade_id,
            acao,
            dados
        ) values (
            p_ator_id,
            'assinatura',
            v_assinatura.id,
            'assinatura.regularizada',
            jsonb_build_object(
                'empresa_id', v_assinatura.empresa_id,
                'bloqueio_manual_mantido', v_assinatura.bloqueio_manual
            )
        );
    end loop;

    return jsonb_build_object(
        'executado', true,
        'referencia', p_referencia,
        'faturas_vencidas', v_faturas_vencidas,
        'assinaturas_inadimplentes', v_assinaturas_inadimplentes,
        'assinaturas_regularizadas', v_assinaturas_regularizadas,
        'acessos_bloqueados', v_acessos_bloqueados,
        'em_tolerancia', v_em_tolerancia
    );
end;
$$;

create or replace function public.regularizar_assinatura_apos_pagamento()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_empresa_id uuid;
    v_bloqueio_manual boolean;
begin
    if old.status <> 'vencida' or new.status = 'vencida' then
        return new;
    end if;

    select a.empresa_id, a.bloqueio_manual
    into v_empresa_id, v_bloqueio_manual
    from public.assinaturas a
    where a.id = new.assinatura_id
      and a.status = 'inadimplente'
    for update;

    if not found or exists (
        select 1
        from public.faturas f
        where f.assinatura_id = new.assinatura_id
          and f.status = 'vencida'
          and f.id <> new.id
    ) then
        return new;
    end if;

    update public.assinaturas
    set status = 'ativa',
        motivo_bloqueio = case
            when bloqueio_manual then motivo_bloqueio
            else null
        end,
        updated_at = timezone('utc', now())
    where id = new.assinatura_id;

    insert into public.eventos_auditoria (
        ator_id,
        entidade,
        entidade_id,
        acao,
        dados
    ) values (
        null,
        'assinatura',
        new.assinatura_id,
        'assinatura.regularizada',
        jsonb_build_object(
            'empresa_id', v_empresa_id,
            'fatura_id', new.id,
            'bloqueio_manual_mantido', v_bloqueio_manual,
            'origem', 'pagamento'
        )
    );

    return new;
end;
$$;

drop trigger if exists faturas_regularizar_assinatura
on public.faturas;

create trigger faturas_regularizar_assinatura
after update of status on public.faturas
for each row
when (old.status is distinct from new.status)
execute function public.regularizar_assinatura_apos_pagamento();

revoke all on function public.processar_inadimplencia(date, uuid)
from public, anon, authenticated;

grant execute on function public.processar_inadimplencia(date, uuid)
to service_role;

revoke all on function public.regularizar_assinatura_apos_pagamento()
from public, anon, authenticated;

notify pgrst, 'reload schema';

commit;
