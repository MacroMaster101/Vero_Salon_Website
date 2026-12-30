-- From the security review of 2026-12-30. Safe to run before or after the new site code.

-- 1) Deleting an account also takes the name off that person's stylist reviews.
--    As 0032 left it, plus the first statement.
create or replace function anonymize_user_bookings(target uuid) returns void
  language sql security definer set search_path = public as $$
  -- before the bookings: the next statement clears the user_id we match on
  update stylist_reviews set customer_name = 'Guest'
  where booking_id in (select id from bookings where user_id = target);
  update bookings set
    customer_name  = 'Deleted',
    customer_phone = '',
    customer_email = null,
    notes          = '',
    user_id        = null
  where user_id = target;
  update salon_reviews set
    name      = 'Guest',
    face      = '',
    photo_url = '',
    user_id   = null
  where user_id = target;
$$;

-- As 0004 left it, plus the reviews of those bookings.
create or replace function purge_old_bookings(older_than_months int default 24) returns int
  language sql security definer set search_path = public as $$
  with anon as (
    update bookings set
      customer_name='Deleted', customer_phone='', customer_email=null, notes='', user_id=null
    where starts_at < now() - (older_than_months || ' months')::interval
      and customer_name <> 'Deleted'
    returning id
  ), reviews as (
    update stylist_reviews set customer_name = 'Guest' where booking_id in (select id from anon)
  ) select count(*)::int from anon;
$$;
revoke execute on function anonymize_user_bookings(uuid) from public, anon, authenticated;
revoke execute on function purge_old_bookings(int)       from public, anon, authenticated;

update stylist_reviews r set customer_name = 'Guest'
from bookings b where r.booking_id = b.id and b.customer_name = 'Deleted' and r.customer_name <> 'Guest';

-- 2) A drawn face made from an email address shows that address. Random faces stay.
update stylists set avatar_url = null
where avatar_url like 'https://api.dicebear.com/%' and avatar_url !~ '[?&]seed=[a-z0-9]{6,40}(&|$)';

-- 3) Visitors could read why a stylist is away. The booking page asks the server, which needs no public policy.
drop policy if exists "public read future blocks" on blocked_slots;
