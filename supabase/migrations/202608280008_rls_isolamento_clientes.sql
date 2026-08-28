begin;

-- Impede criação de objetos no schema exposto por papéis da API.
revoke create on schema public from public, anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;

-- Novos objetos deixam de nascer expostos automaticamente pela Data API.
alter default privileges for role postgres in schema public
    revoke select, insert, update, delete on tables
    from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
    revoke execute on functions
    from public, anon, authenticated, service_role;

alter default privileges for role postgres in schema public
    revoke usage, select on sequences
    from anon, authenticated, service_role;

-- Reafirma RLS em todas as tabelas do portal e da cobrança.
alter table public.perfis enable row level security;
alter table public.empresas_clientes enable row level security;
alter table public.usuarios_empresas enable row level security;
alter table public.solucoes enable row level security;
alter table public.planos enable row level security;
alter table public.assinaturas enable row level security;
alter table public.faturas enable row level security;
alter table public.transacoes_pagamento enable row level security;
alter table public.eventos_auditoria enable row level security;
alter table public.notificacoes_cobranca enable row level security;

-- Um cliente enxerga somente o próprio vínculo. Administradores continuam
-- enxergando todos os vínculos pelo painel administrativo.
drop policy if exists usuarios_empresas_select_membro_ou_admin
on public.usuarios_empresas;

create policy usuarios_empresas_select_proprio_ou_admin
on public.usuarios_empresas
for select
to authenticated
using (
    (select public.usuario_e_admin())
    or (
        usuario_id = (select auth.uid())
        and status = 'ativo'
    )
);

-- O payload bruto do gateway pode conter metadados internos. Clientes recebem
-- apenas os campos necessários ao histórico exibido no portal.
revoke select on table public.transacoes_pagamento from authenticated;

grant select (
    id,
    fatura_id,
    status,
    metodo,
    pago_em,
    created_at
) on table public.transacoes_pagamento to authenticated;

-- Reforça que o navegador nunca altera dados financeiros ou administrativos.
revoke insert, update, delete on table public.perfis from anon, authenticated;
revoke insert, update, delete on table public.empresas_clientes from anon, authenticated;
revoke insert, update, delete on table public.usuarios_empresas from anon, authenticated;
revoke insert, update, delete on table public.solucoes from anon, authenticated;
revoke insert, update, delete on table public.planos from anon, authenticated;
revoke insert, update, delete on table public.assinaturas from anon, authenticated;
revoke insert, update, delete on table public.faturas from anon, authenticated;
revoke insert, update, delete on table public.transacoes_pagamento from anon, authenticated;
revoke insert, update, delete on table public.eventos_auditoria from anon, authenticated;
revoke all on table public.notificacoes_cobranca from anon, authenticated;

-- Funções auxiliares e triggers não podem ser chamadas diretamente pela API.
revoke execute on function public.set_updated_at()
from public, anon, authenticated;
revoke execute on function public.handle_new_user()
from public, anon, authenticated;
revoke execute on function public.regularizar_assinatura_apos_pagamento()
from public, anon, authenticated;

-- Somente estas verificações são necessárias para as políticas RLS.
revoke execute on function public.usuario_e_admin()
from public, anon, authenticated;
revoke execute on function public.usuario_pertence_empresa(uuid)
from public, anon, authenticated;
grant execute on function public.usuario_e_admin() to authenticated;
grant execute on function public.usuario_pertence_empresa(uuid) to authenticated;

-- RPCs privilegiadas permanecem exclusivas do servidor com service role.
revoke execute on function public.cadastrar_cliente_inicial(
    uuid, text, text, text, text
) from public, anon, authenticated;
grant execute on function public.cadastrar_cliente_inicial(
    uuid, text, text, text, text
) to service_role;

revoke execute on function public.cadastrar_plano(
    uuid, text, text, text, text, text, integer, text
) from public, anon, authenticated;
grant execute on function public.cadastrar_plano(
    uuid, text, text, text, text, text, integer, text
) to service_role;

revoke execute on function public.cadastrar_cliente_com_assinatura(
    uuid, uuid, text, text, text, text, uuid, date, date, text
) from public, anon, authenticated;
grant execute on function public.cadastrar_cliente_com_assinatura(
    uuid, uuid, text, text, text, text, uuid, date, date, text
) to service_role;

revoke execute on function public.alterar_bloqueio_cliente(
    uuid, uuid, boolean, text
) from public, anon, authenticated;
grant execute on function public.alterar_bloqueio_cliente(
    uuid, uuid, boolean, text
) to service_role;

revoke execute on function public.cadastrar_assinatura_empresa(
    uuid, uuid, uuid, date, date, text
) from public, anon, authenticated;
grant execute on function public.cadastrar_assinatura_empresa(
    uuid, uuid, uuid, date, date, text
) to service_role;

revoke execute on function public.registrar_preferencia_mercado_pago(
    uuid, uuid, text, text
) from public, anon, authenticated;
grant execute on function public.registrar_preferencia_mercado_pago(
    uuid, uuid, text, text
) to service_role;

revoke execute on function public.processar_pagamento_mercado_pago(
    uuid, text, integer, text, text, timestamptz, jsonb
) from public, anon, authenticated;
grant execute on function public.processar_pagamento_mercado_pago(
    uuid, text, integer, text, text, timestamptz, jsonb
) to service_role;

revoke execute on function public.gerar_faturas_recorrentes(
    date, integer, uuid
) from public, anon, authenticated;
grant execute on function public.gerar_faturas_recorrentes(
    date, integer, uuid
) to service_role;

revoke execute on function public.processar_inadimplencia(date, uuid)
from public, anon, authenticated;
grant execute on function public.processar_inadimplencia(date, uuid)
to service_role;

revoke execute on function public.reservar_lembretes_cobranca(date, integer)
from public, anon, authenticated;
grant execute on function public.reservar_lembretes_cobranca(date, integer)
to service_role;

revoke execute on function public.finalizar_lembrete_cobranca(
    uuid, boolean, text
) from public, anon, authenticated;
grant execute on function public.finalizar_lembrete_cobranca(
    uuid, boolean, text
) to service_role;

-- Verificações de segurança: qualquer falha cancela toda a migration.
do $$
declare
    v_tabela text;
begin
    foreach v_tabela in array array[
        'perfis',
        'empresas_clientes',
        'usuarios_empresas',
        'solucoes',
        'planos',
        'assinaturas',
        'faturas',
        'transacoes_pagamento',
        'eventos_auditoria',
        'notificacoes_cobranca'
    ] loop
        if not exists (
            select 1
            from pg_catalog.pg_class c
            join pg_catalog.pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public'
              and c.relname = v_tabela
              and c.relrowsecurity
        ) then
            raise exception 'RLS não está ativo em public.%', v_tabela;
        end if;

        if has_table_privilege(
            'anon',
            format('public.%I', v_tabela),
            'SELECT,INSERT,UPDATE,DELETE'
        ) then
            raise exception 'anon ainda possui acesso a public.%', v_tabela;
        end if;

        if has_table_privilege(
            'authenticated',
            format('public.%I', v_tabela),
            'INSERT,UPDATE,DELETE'
        ) then
            raise exception 'authenticated ainda pode alterar public.%', v_tabela;
        end if;
    end loop;

    if has_column_privilege(
        'authenticated',
        'public.transacoes_pagamento',
        'dados_gateway',
        'SELECT'
    ) then
        raise exception 'dados_gateway ainda está exposto a authenticated';
    end if;

    if has_function_privilege(
        'anon',
        'public.usuario_e_admin()',
        'EXECUTE'
    ) then
        raise exception 'usuario_e_admin ainda pode ser executada por anon';
    end if;
end;
$$;

notify pgrst, 'reload schema';

commit;
