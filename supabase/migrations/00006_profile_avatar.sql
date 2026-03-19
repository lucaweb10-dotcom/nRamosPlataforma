begin;

-- Adicionar campo de avatar ao perfil
alter table public.profiles 
  add column if not exists avatar_url text;

commit;
