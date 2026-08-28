begin;

create index if not exists eventos_auditoria_acao_created_idx
on public.eventos_auditoria(acao, created_at desc);

-- A aplicação pode acrescentar e consultar eventos, mas nunca reescrever ou
-- apagar o histórico. Manutenções excepcionais continuam restritas ao banco.
revoke update, delete, truncate
on table public.eventos_auditoria
from service_role, anon, authenticated;

grant select, insert
on table public.eventos_auditoria
to service_role;

revoke insert
on table public.eventos_auditoria
from anon, authenticated;

notify pgrst, 'reload schema';

commit;
