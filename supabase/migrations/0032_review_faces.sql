-- Who a salon review shows as.
--
-- face:      the seed of a drawn face, random for guests, so the same review
--            always has the same one. Never an email or a name.
-- photo_url: the profile picture of someone who was signed in ('' = use face).
-- verified:  they were signed in and had a finished booking at that salon.
-- user_id:   whose review it is, so the picture follows their profile and goes
--            when the account goes. The public cannot read this column.
alter table salon_reviews add column if not exists user_id   uuid references auth.users(id) on delete set null;
alter table salon_reviews add column if not exists face      text not null default '';
alter table salon_reviews add column if not exists photo_url text not null default '';
alter table salon_reviews add column if not exists verified  boolean not null default false;

create index if not exists salon_reviews_user_idx on salon_reviews (user_id);
grant select (face, photo_url, verified) on salon_reviews to anon, authenticated;

-- Deleting an account also takes the name and picture off its reviews; the
-- rating and the words stay. As 0004 left it, plus the salon_reviews part.
create or replace function anonymize_user_bookings(target uuid) returns void
  language sql security definer set search_path = public as $$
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
revoke execute on function anonymize_user_bookings(uuid) from public, anon, authenticated;
