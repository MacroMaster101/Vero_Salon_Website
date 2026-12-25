-- Sign-up now asks for a mobile number. It arrives in the new user's metadata;
-- copy it to the profile, next to the name. Metadata is written by the person
-- signing up, so only a Sri Lankan number in the site's own format is kept
-- (same rule as slLankaPhone in src/lib/validators.ts); anything else, and
-- Google or invited accounts, get null as before.
create or replace function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, email, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    case when new.raw_user_meta_data->>'phone' ~ '^(\+94|0)[0-9]{9}$' then new.raw_user_meta_data->>'phone' end
  )
  on conflict (id) do nothing;
  return new;
end; $$;
