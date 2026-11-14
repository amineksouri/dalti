create or replace function public.sync_auth_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles(id,full_name,email,phone,date_of_birth,account_type)
  values(
    NEW.id,
    left(coalesce(nullif(NEW.raw_user_meta_data->>'full_name',''), nullif(NEW.raw_user_meta_data->>'name',''), ''),100),
    coalesce(NEW.email,''),
    left(coalesce(NEW.raw_user_meta_data->>'phone',''),30),
    case when coalesce(NEW.raw_user_meta_data->>'date_of_birth','') ~ '^\d{4}-\d{2}-\d{2}$' then (NEW.raw_user_meta_data->>'date_of_birth')::date else null end,
    case when NEW.raw_user_meta_data->>'account_type'='business' then 'business' else 'individual' end
  )
  on conflict(id) do update set
    email=excluded.email,
    full_name=case when public.profiles.full_name='' then excluded.full_name else public.profiles.full_name end,
    phone=case when public.profiles.phone='' then excluded.phone else public.profiles.phone end,
    date_of_birth=coalesce(public.profiles.date_of_birth, excluded.date_of_birth);
  if NEW.email='avrid.agency@gmail.com' and NEW.email_confirmed_at is not null then
    insert into public.user_roles(user_id,role) values(NEW.id,'platform_owner') on conflict do nothing;
  end if;
  return NEW;
end $$;