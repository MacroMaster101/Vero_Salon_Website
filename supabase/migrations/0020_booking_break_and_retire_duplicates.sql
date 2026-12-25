-- 0020: (1) the database itself refuses bookings that fall in the daily
-- break; (2) hide the old services the 0019 price list replaced.
--
-- 0019 gave business_hours an optional break (now 2 PM – 6 PM). The website
-- checks it in code, but the mobile app's edge functions (get-availability,
-- create-booking, reschedule-booking) only read open/close, so app customers
-- could still book 2 – 6 PM. This trigger closes that gap for every writer.
--
-- It runs only when a booking is created or its times change, so status
-- updates (staff marking done, cancels) and existing bookings are untouched.
-- Day and minutes are taken in salon time (Asia/Colombo); day_of_week uses
-- 0 = Sunday, the same as the website.

create or replace function enforce_booking_break() returns trigger
  language plpgsql set search_path = public as $$
declare
  local_start timestamp;
  start_min   int;
  end_min     int;
  h           business_hours%rowtype;
begin
  if tg_op = 'UPDATE'
     and new.starts_at = old.starts_at and new.ends_at = old.ends_at then
    return new;
  end if;

  local_start := new.starts_at at time zone 'Asia/Colombo';
  start_min := extract(hour from local_start)::int * 60 + extract(minute from local_start)::int;
  end_min := start_min + ceil(extract(epoch from (new.ends_at - new.starts_at)) / 60)::int;

  select * into h from business_hours where day_of_week = extract(dow from local_start)::int;
  if found and h.break_start_minute is not null and h.break_end_minute is not null
     and start_min < h.break_end_minute and h.break_start_minute < end_min then
    raise exception 'That time falls in the salon''s daily break. Please pick another time.'
      using errcode = 'check_violation', hint = 'booking_in_break';
  end if;
  return new;
end; $$;

drop trigger if exists bookings_enforce_break on bookings;
create trigger bookings_enforce_break before insert or update of starts_at, ends_at on bookings
  for each row execute function enforce_booking_break();

-- ── 2. retire duplicates of the price list ────────────────
-- Each of these is replaced by a 0019 service with the salon's real price:
--   gents-cut  'Gents Cut & Style' 900  → hair-cut  'Hair Cut Only' 500
--   beard      'Beard Grooming'    500  → beard-cut 'Beard Cut Only' 500
--   facial     'Clean-up & Facial' 2500 → cleanup   'Cleanup' 2500
-- Hidden, not deleted: past bookings still point at them.
update services set is_active = false where slug in ('gents-cut', 'beard', 'facial');
