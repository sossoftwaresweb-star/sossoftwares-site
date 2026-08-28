begin;

create or replace function public.confirmar_senha_atualizada()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_usuario_id uuid := (select auth.uid());
    v_perfil public.perfis%rowtype;
begin
    if v_usuario_id is null then
        raise exception 'Sessão inválida.';
    end if;

    select *
    into v_perfil
    from public.perfis
    where id = v_usuario_id
    for update;

    if not found or v_perfil.status <> 'ativo' then
        raise exception 'Perfil indisponível.';
    end if;

    update public.perfis
    set deve_trocar_senha = false,
        updated_at = timezone('utc', now())
    where id = v_usuario_id;

    insert into public.eventos_auditoria (
        ator_id,
        entidade,
        entidade_id,
        acao,
        dados
    ) values (
        v_usuario_id,
        'perfil',
        v_usuario_id,
        'conta.senha_redefinida',
        jsonb_build_object('role', v_perfil.role)
    );
end;
$$;

revoke execute on function public.confirmar_senha_atualizada()
from public, anon, authenticated;

grant execute on function public.confirmar_senha_atualizada()
to authenticated;

notify pgrst, 'reload schema';

commit;
