-- =============================================================================
-- CORREÇÃO DE SEGURANÇA
-- A policy profiles_update_own deixava o cliente alterar QUALQUER coluna do
-- próprio profile, inclusive `role`. Um cliente logado podia virar admin.
-- A policy appts_client_update deixava o cliente alterar valor, horário e status
-- do próprio agendamento direto pela API. O app não depende dela: cancelar,
-- remarcar e avaliar passam por server actions com service role.
-- =============================================================================

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- auth.uid() é nulo para service role e SQL Editor (server actions seguem ok).
  if auth.uid() is not null and not public.is_admin()
     and (new.role is distinct from old.role
          or new.loyalty_points is distinct from old.loyalty_points) then
    raise exception 'Sem permissão para alterar este campo.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_update on public.profiles;
create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

drop policy if exists appts_client_update on public.appointments;
