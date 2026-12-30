-- Service times in clean half hours, so visits line up with the 30-minute
-- booking times: 15 → 30, 45 → 60, 75 → 90 (always up, never cut short).
-- Hair + beard and hair + scrub are one-hour visits.
update services set duration_min = 60
where slug in ('pkg-hair-beard', 'pkg-hair-scrub') and duration_min = 75;

update services set duration_min = ceil(duration_min / 30.0)::int * 30
where duration_min % 30 <> 0;
