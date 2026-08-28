begin;

create table if not exists public.notificacoes_cobranca (
    id uuid primary key default gen_random_uuid(),
    fatura_id uuid not null references public.faturas(id) on delete cascade,
    tipo text not null check (tipo in (
        'vencimento_3_dias',
        'vencimento_1_dia',
        'pagamento_atrasado',
        'acesso_bloqueado'
    )),
    destinatario text not null,
    status text not null default 'reservada'
        check (status in ('reservada', 'enviada', 'falha')),
    tentativas smallint not null default 1
        check (tentativas between 1 and 3),
    erro text,
    reservada_em timestamptz not null default timezone('utc', now()),
    enviada_em timestamptz,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique (fatura_id, tipo, destinatario)
);

create index if not exists notificacoes_cobranca_status_idx
on public.notificacoes_cobranca(status, reservada_em)
where status in ('reservada', 'falha');

alter table public.notificacoes_cobranca enable row level security;

revoke all on table public.notificacoes_cobranca from anon, authenticated;
grant all on table public.notificacoes_cobranca to service_role;

create or replace function public.reservar_lembretes_cobranca(
    p_referencia date,
    p_limite integer
)
returns table (
    notificacao_id uuid,
    tipo text,
    destinatario text,
    empresa_nome text,
    fatura_id uuid,
    descricao text,
    valor_centavos integer,
    vencimento date,
    tolerancia_dias smallint
)
language plpgsql
security definer
set search_path = ''
as $$
begin
    p_referencia := coalesce(p_referencia, current_date);

    if p_limite is null or p_limite not between 1 and 100 then
        raise exception 'O limite deve estar entre 1 e 100.';
    end if;

    if not pg_try_advisory_xact_lock(72401, 3) then
        return;
    end if;

    return query
    with candidatos as (
        select
            f.id as fatura_id,
            aviso.tipo,
            lower(trim(e.email_financeiro)) as destinatario
        from public.faturas f
        join public.assinaturas a on a.id = f.assinatura_id
        join public.empresas_clientes e on e.id = f.empresa_id
        cross join lateral (
            values
                (
                    'vencimento_3_dias'::text,
                    f.status = 'aberta'
                    and f.vencimento = p_referencia + 3
                ),
                (
                    'vencimento_1_dia'::text,
                    f.status = 'aberta'
                    and f.vencimento = p_referencia + 1
                ),
                (
                    'pagamento_atrasado'::text,
                    f.status = 'vencida'
                    and p_referencia > f.vencimento
                    and p_referencia <= f.vencimento + a.tolerancia_dias
                ),
                (
                    'acesso_bloqueado'::text,
                    f.status = 'vencida'
                    and p_referencia > f.vencimento + a.tolerancia_dias
                )
        ) as aviso(tipo, elegivel)
        where aviso.elegivel
          and a.status in ('ativa', 'pendente', 'inadimplente')
          and nullif(trim(e.email_financeiro), '') is not null
        order by f.vencimento, f.id, aviso.tipo
        limit p_limite
    ), inseridas as (
        insert into public.notificacoes_cobranca (
            fatura_id,
            tipo,
            destinatario
        )
        select c.fatura_id, c.tipo, c.destinatario
        from candidatos c
        on conflict (fatura_id, tipo, destinatario) do nothing
        returning id
    ), repetidas as (
        update public.notificacoes_cobranca n
        set status = 'reservada',
            tentativas = n.tentativas + 1,
            erro = null,
            reservada_em = timezone('utc', now()),
            updated_at = timezone('utc', now())
        where n.id in (
            select n2.id
            from public.notificacoes_cobranca n2
            where n2.tentativas < 3
              and exists (
                  select 1
                  from public.faturas f2
                  where f2.id = n2.fatura_id
                    and f2.status in ('aberta', 'vencida')
              )
              and (
                  n2.status = 'falha'
                  or (
                      n2.status = 'reservada'
                      and n2.reservada_em < timezone('utc', now()) - interval '30 minutes'
                  )
              )
            order by n2.updated_at, n2.id
            limit p_limite
            for update skip locked
        )
        returning n.id
    ), reservadas as (
        select i.id from inseridas i
        union all
        select r.id from repetidas r
    )
    select
        n.id,
        n.tipo,
        n.destinatario,
        e.nome_fantasia,
        f.id,
        f.descricao,
        f.valor_centavos,
        f.vencimento,
        a.tolerancia_dias
    from reservadas r
    join public.notificacoes_cobranca n on n.id = r.id
    join public.faturas f on f.id = n.fatura_id
    join public.assinaturas a on a.id = f.assinatura_id
    join public.empresas_clientes e on e.id = f.empresa_id
    order by f.vencimento, n.id;
end;
$$;

create or replace function public.finalizar_lembrete_cobranca(
    p_notificacao_id uuid,
    p_sucesso boolean,
    p_erro text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_notificacao public.notificacoes_cobranca%rowtype;
begin
    select *
    into v_notificacao
    from public.notificacoes_cobranca
    where id = p_notificacao_id
    for update;

    if not found then
        raise exception 'Notificação não encontrada.';
    end if;

    if v_notificacao.status = 'enviada' then
        return;
    end if;

    update public.notificacoes_cobranca
    set status = case when p_sucesso then 'enviada' else 'falha' end,
        erro = case
            when p_sucesso then null
            else left(coalesce(nullif(trim(p_erro), ''), 'Falha não informada.'), 500)
        end,
        enviada_em = case
            when p_sucesso then timezone('utc', now())
            else null
        end,
        updated_at = timezone('utc', now())
    where id = p_notificacao_id;

    if p_sucesso then
        insert into public.eventos_auditoria (
            ator_id,
            entidade,
            entidade_id,
            acao,
            dados
        ) values (
            null,
            'fatura',
            v_notificacao.fatura_id,
            'cobranca.lembrete_enviado',
            jsonb_build_object(
                'tipo', v_notificacao.tipo,
                'destinatario', v_notificacao.destinatario,
                'tentativa', v_notificacao.tentativas
            )
        );
    end if;
end;
$$;

revoke all on function public.reservar_lembretes_cobranca(date, integer)
from public, anon, authenticated;
grant execute on function public.reservar_lembretes_cobranca(date, integer)
to service_role;

revoke all on function public.finalizar_lembrete_cobranca(uuid, boolean, text)
from public, anon, authenticated;
grant execute on function public.finalizar_lembrete_cobranca(uuid, boolean, text)
to service_role;

notify pgrst, 'reload schema';

commit;
