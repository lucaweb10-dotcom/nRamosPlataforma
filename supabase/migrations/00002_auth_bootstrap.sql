begin;

-- Cria tenant + perfil ADMIN para um usuario ja criado no Auth.
-- SECURITY DEFINER permite executar com privilegios de banco, mantendo a logica centralizada.
create or replace function public.bootstrap_company_for_user(
  p_user_id uuid,
  p_company_name text,
  p_full_name text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required';
  end if;

  if p_company_name is null or btrim(p_company_name) = '' then
    raise exception 'p_company_name is required';
  end if;

  if exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'profile already exists for this user';
  end if;

  insert into public.companies (name)
  values (btrim(p_company_name))
  returning id into v_company_id;

  insert into public.profiles (id, company_id, full_name, role)
  values (
    p_user_id,
    v_company_id,
    nullif(btrim(p_full_name), ''),
    'ADMIN'
  );

  return v_company_id;
end;
$$;

revoke all on function public.bootstrap_company_for_user(uuid, text, text) from public;
grant execute on function public.bootstrap_company_for_user(uuid, text, text) to service_role;

commit;
