begin;

create or replace function public.gerar_faturas_recorrentes(
    p_referencia date,
    p_horizonte_dias integer,
    p_ator_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_assinatura record;
    v_data_limite date;
    v_vencimento date;
    v_competencia date;
    v_fatura_id uuid;
    v_meses integer;
    v_iteracoes integer;
    v_assinaturas_processadas integer := 0;
    v_faturas_criadas integer := 0;
    v_faturas_existentes integer := 0;
    v_faturas_gratuitas_regularizadas integer := 0;
begin
    p_referencia := coalesce(p_referencia, current_date);

    if p_horizonte_dias is null or p_horizonte_dias not between 0 and 90 then
        raise exception 'O horizonte deve estar entre 0 e 90 dias.';
    end if;

    if p_ator_id is not null and not exists (
        select 1
        from public.perfis p
        where p.id = p_ator_id
          and p.role = 'admin'
          and p.status = 'ativo'
    ) then
        raise exception 'Administrador inválido.';
    end if;

    if not pg_try_advisory_xact_lock(72401, 1) then
        return jsonb_build_object(
            'executado', false,
            'motivo', 'geracao_em_andamento',
            'referencia', p_referencia,
            'horizonte_ate', p_referencia + p_horizonte_dias,
            'assinaturas_processadas', 0,
            'faturas_criadas', 0,
            'faturas_existentes', 0,
            'faturas_gratuitas_regularizadas', 0
        );
    end if;

    v_data_limite := p_referencia + p_horizonte_dias;

    update public.faturas
    set status = 'paga',
        paga_em = coalesce(paga_em, timezone('utc', now())),
        updated_at = timezone('utc', now())
    where valor_centavos = 0
      and status in ('rascunho', 'aberta', 'vencida');

    get diagnostics v_faturas_gratuitas_regularizadas = row_count;

    for v_assinatura in
        select
            a.id,
            a.empresa_id,
            a.proximo_vencimento,
            p.nome as plano_nome,
            p.valor_centavos,
            p.periodicidade,
            s.nome as solucao_nome
        from public.assinaturas a
        join public.planos p on p.id = a.plano_id
        join public.solucoes s on s.id = p.solucao_id
        where a.status in ('ativa', 'pendente')
          and a.proximo_vencimento is not null
          and a.proximo_vencimento <= v_data_limite
        order by a.proximo_vencimento, a.id
        for update of a skip locked
    loop
        v_assinaturas_processadas := v_assinaturas_processadas + 1;
        v_vencimento := v_assinatura.proximo_vencimento;
        v_iteracoes := 0;
        v_meses := case v_assinatura.periodicidade
            when 'mensal' then 1
            when 'trimestral' then 3
            when 'semestral' then 6
            when 'anual' then 12
            else null
        end;

        if v_meses is null then
            raise exception 'Periodicidade inválida na assinatura %.',
                v_assinatura.id;
        end if;

        while v_vencimento <= v_data_limite loop
            v_iteracoes := v_iteracoes + 1;

            if v_iteracoes > 120 then
                raise exception 'Assinatura % possui vencimentos antigos demais.',
                    v_assinatura.id;
            end if;

            v_competencia := date_trunc('month', v_vencimento)::date;
            v_fatura_id := null;

            select f.id
            into v_fatura_id
            from public.faturas f
            where f.assinatura_id = v_assinatura.id
              and f.competencia = v_competencia
              and f.status not in ('cancelada', 'estornada')
            limit 1;

            if v_fatura_id is null then
                insert into public.faturas (
                    empresa_id,
                    assinatura_id,
                    descricao,
                    competencia,
                    valor_centavos,
                    vencimento,
                    status,
                    paga_em
                ) values (
                    v_assinatura.empresa_id,
                    v_assinatura.id,
                    'Assinatura ' || v_assinatura.solucao_nome ||
                        ' — ' || v_assinatura.plano_nome,
                    v_competencia,
                    v_assinatura.valor_centavos,
                    v_vencimento,
                    case
                        when v_assinatura.valor_centavos = 0 then 'paga'
                        else 'aberta'
                    end,
                    case
                        when v_assinatura.valor_centavos = 0
                            then timezone('utc', now())
                        else null
                    end
                )
                returning id into v_fatura_id;

                v_faturas_criadas := v_faturas_criadas + 1;

                insert into public.eventos_auditoria (
                    ator_id,
                    entidade,
                    entidade_id,
                    acao,
                    dados
                ) values (
                    p_ator_id,
                    'fatura',
                    v_fatura_id,
                    'fatura.gerada_automaticamente',
                    jsonb_build_object(
                        'assinatura_id', v_assinatura.id,
                        'empresa_id', v_assinatura.empresa_id,
                        'competencia', v_competencia,
                        'vencimento', v_vencimento,
                        'valor_centavos', v_assinatura.valor_centavos,
                        'origem', case
                            when p_ator_id is null then 'cron'
                            else 'administrador'
                        end
                    )
                );
            else
                v_faturas_existentes := v_faturas_existentes + 1;
            end if;

            v_vencimento := (
                v_vencimento + make_interval(months => v_meses)
            )::date;
        end loop;

        update public.assinaturas
        set proximo_vencimento = v_vencimento,
            updated_at = timezone('utc', now())
        where id = v_assinatura.id;
    end loop;

    return jsonb_build_object(
        'executado', true,
        'referencia', p_referencia,
        'horizonte_ate', v_data_limite,
        'assinaturas_processadas', v_assinaturas_processadas,
        'faturas_criadas', v_faturas_criadas,
        'faturas_existentes', v_faturas_existentes,
        'faturas_gratuitas_regularizadas',
            v_faturas_gratuitas_regularizadas
    );
end;
$$;

revoke all on function public.gerar_faturas_recorrentes(
    date,
    integer,
    uuid
) from public, anon, authenticated;

grant execute on function public.gerar_faturas_recorrentes(
    date,
    integer,
    uuid
) to service_role;

notify pgrst, 'reload schema';

commit;
