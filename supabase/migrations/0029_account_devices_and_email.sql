-- The account window: signed-in devices, and changing the email.

-- ── 1) the devices someone is signed in on ──
-- auth.sessions is not reachable from the site. These show and end only the caller's own sessions.
create or replace function public.my_devices()
  returns table (id uuid, user_agent text, signed_in_at timestamptz, last_used_at timestamptz, is_current boolean)
  language sql stable security definer set search_path = '' as $$
  select s.id, s.user_agent, s.created_at,
         greatest(s.created_at, s.refreshed_at at time zone 'utc'),
         s.id::text = coalesce(auth.jwt() ->> 'session_id', '')
    from auth.sessions s
   where s.user_id = auth.uid() and (s.not_after is null or s.not_after > now())
   order by 5 desc, 4 desc
   limit 20;
$$;

create or replace function public.sign_out_device(device uuid) returns void
  language sql security definer set search_path = '' as $$
  delete from auth.sessions s where s.id = device and s.user_id = auth.uid();
$$;

revoke execute on function public.my_devices() from public, anon;
revoke execute on function public.sign_out_device(uuid) from public, anon;
grant execute on function public.my_devices() to authenticated;
grant execute on function public.sign_out_device(uuid) to authenticated;

-- ── 2) profiles.email follows the address they sign in with ──
-- It could not be edited since 0013, so a confirmed change of email never reached it. Whoever writes the row, it now
-- takes the address from auth.users; everything else in this function is as 0016 left it.
create or replace function public.protect_profile_privileges() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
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
     and old.role in ('user','staff','receptionist')
     and new.role in ('user','staff','receptionist') then
    return new;
  end if;
  new.role := old.role;
  new.stylist_id := old.stylist_id;
  return new;
end; $$;

create or replace function public.sync_profile_email() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end; $$;
revoke execute on function public.sync_profile_email() from public, anon, authenticated;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function public.sync_profile_email();
