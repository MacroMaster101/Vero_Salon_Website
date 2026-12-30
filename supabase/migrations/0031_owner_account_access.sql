-- Who may handle which account.
--   web dev: every account.
--   owner:   staff and receptionists, plus the customer accounts the web dev
--            handed over. Until now the owner could read and change every customer.
-- owner_access: null = the web dev's only, 'asked' = the owner asked for it,
-- 'given' = the owner may handle it.
alter table public.profiles add column if not exists owner_access text;
do $$ begin
  alter table public.profiles add constraint profiles_owner_access_check check (owner_access in ('asked', 'given'));
exception when duplicate_object then null;
end $$;

drop policy if exists "owner read profiles" on public.profiles;
create policy "owner read profiles" on public.profiles for select using (
  auth_role() = 'owner' and (
    id = auth.uid() or role in ('staff', 'receptionist') or (role = 'user' and owner_access = 'given')
  )
);
drop policy if exists "owner update team profiles" on public.profiles;
create policy "owner update team profiles" on public.profiles for update using (
  auth_role() = 'owner' and (role in ('staff', 'receptionist') or (role = 'user' and owner_access = 'given'))
) with check (
  auth_role() = 'owner' and (role in ('staff', 'receptionist') or (role = 'user' and owner_access = 'given'))
);

-- As 0029 left it, plus owner_access: only a web dev or the site's server sets it.
create or replace function public.protect_profile_privileges() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if auth_role() <> 'admin' and coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    new.owner_access := old.owner_access;
  end if;
  if (old.role = 'webdev' or new.role = 'webdev') and auth_real_role() <> 'webdev' then
    new.role := old.role;
    new.stylist_id := old.stylist_id;
    new.email := coalesce((select u.email from auth.users u where u.id = new.id), old.email);
    return new;
  end if;
  if auth_role() = 'admin' then          -- i.e. a webdev
    return new;
  end if;
  new.email := coalesce((select u.email from auth.users u where u.id = new.id), old.email);
  if auth_role() = 'owner'
     and (old.role in ('staff','receptionist') or (old.role = 'user' and old.owner_access = 'given'))
     and new.role in ('user','staff','receptionist') then
    -- someone who leaves the team stays with the owner
    if new.role = 'user' then new.owner_access := 'given'; end if;
    return new;
  end if;
  new.role := old.role;
  new.stylist_id := old.stylist_id;
  return new;
end; $$;
