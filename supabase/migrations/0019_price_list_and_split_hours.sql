-- 0019: the salon's printed price list + split booking hours.
--
-- 1. business_hours gets an optional daily break (break_start_minute ..
--    break_end_minute). No booking may start in or run into the break. Both
--    columns null = no break. The salon now takes bookings 6 AM – 2 PM and
--    6 PM – midnight every day: open 360, close 1440, break 840 – 1080.
-- 2. A "Packages" category and every service from the price list. Existing
--    services are left as they are; a slug that already exists is skipped.
-- 3. Contact numbers: Pasyala's second line is now 070 670 2080
--    (071 094 4410 moves to the Mallawa / Kaleliya branch, set in code;
--    075 095 3004 is retired).

-- ── 1. split hours ─────────────────────────────────────────
alter table business_hours add column if not exists break_start_minute integer;
alter table business_hours add column if not exists break_end_minute integer;

alter table business_hours drop constraint if exists business_hours_break_check;
alter table business_hours add constraint business_hours_break_check check (
  (break_start_minute is null and break_end_minute is null)
  or (break_start_minute is not null and break_end_minute is not null
      and open_minute < break_start_minute
      and break_start_minute < break_end_minute
      and break_end_minute < close_minute)
);

insert into business_hours (day_of_week, open_minute, close_minute, break_start_minute, break_end_minute, is_closed)
select dow, 360, 1440, 840, 1080, false from generate_series(0, 6) as dow
on conflict (day_of_week) do update
  set open_minute = excluded.open_minute, close_minute = excluded.close_minute,
      break_start_minute = excluded.break_start_minute, break_end_minute = excluded.break_end_minute,
      is_closed = excluded.is_closed;

-- ── 2. price list ──────────────────────────────────────────
insert into service_categories (slug, name, note, image_url, icon, sort_order) values
  ('packages', 'Packages', 'Combined visits at a better price.', '/images/services/hair.png', 'tag', 0)
on conflict (slug) do nothing;

insert into services (slug, name, description, category, price_lkr, duration_min, icon, bookable, sort_order) values
  -- packages
  ('pkg-hair-beard',                 'Hair Cut + Beard Cut',                         'Hair cut and beard cut.',                          'packages', 1000,  75, 'scissors', true, 101),
  ('pkg-hair-beard-massage',         'Hair Cut + Beard Cut + Head Massage',          'Hair cut, beard cut and head massage.',            'packages', 1500,  90, 'scissors', true, 102),
  ('pkg-hair-beard-cleanup',         'Hair Cut + Beard Cut + Cleanup',               'Hair cut, beard cut and cleanup.',                 'packages', 2500,  90, 'scissors', true, 103),
  ('pkg-hair-beard-massage-facial',  'Hair Cut + Beard Cut + Head Massage + Facial', 'Hair cut, beard cut, head massage and facial.',     'packages', 4000, 120, 'star',     true, 104),
  ('pkg-hair-beard-facial-pedicure', 'Hair Cut + Beard Cut + Facial + Pedicure',     'Hair cut, beard cut, facial and pedicure.',        'packages', 6000, 180, 'star',     true, 105),
  ('pkg-hair-scrub',                 'Hair Cut + Scrub',                             'Hair cut and face scrub.',                         'packages',  800,  75, 'scissors', true, 106),
  ('pkg-beard-scrub',                'Beard Cut + Scrub',                            'Beard cut and face scrub.',                        'packages',  800,  45, 'razor',    true, 107),
  -- single services
  ('hair-cut',                 'Hair Cut Only',            'Hair cut on its own.',                         'hair',      500,  60, 'scissors', true, 111),
  ('head-massage',             'Head Massage Only',        'Relaxing head massage.',                       'hair',      500,  30, 'beauty',   true, 112),
  ('head-steamer-oil-massage', 'Head Steamer Oil Massage', 'Steamed oil massage for the scalp. Up to Rs 2,000.', 'hair', 2000,  45, 'beauty',   true, 113),
  ('ishori-treatment',         'Ishori Treatment',         'Ishori hair treatment.',                       'hair',     2000,  60, 'beauty',   true, 114),
  ('beard-cut',                'Beard Cut Only',           'Beard cut on its own.',                        'grooming',  500,  30, 'razor',    true, 121),
  ('scrub',                    'Scrub Only',               'Face scrub.',                                  'beauty',    500,  30, 'beauty',   true, 131),
  ('face-mask',                'Face Mask',                'Face mask treatment.',                         'beauty',    500,  30, 'beauty',   true, 132),
  ('herbal-facial',            'Herbal Facial Only',       'Herbal facial.',                               'beauty',   4000,  60, 'beauty',   true, 133),
  ('gold-facial',              'Gold Facial Only',         'Gold facial.',                                 'beauty',   5000,  60, 'beauty',   true, 134),
  ('cleanup',                  'Cleanup',                  'Face cleanup.',                                'beauty',   2500,  60, 'beauty',   true, 135),
  ('pedicure',                 'Pedicure',                 'Foot care and nail finish.',                   'beauty',   3000,  60, 'beauty',   true, 136)
on conflict (slug) do nothing;

-- ── 3. contact numbers ─────────────────────────────────────
update site_content
   set value = jsonb_set(value, '{phoneOther}', '"070 670 2080"')
 where key = 'contact';
