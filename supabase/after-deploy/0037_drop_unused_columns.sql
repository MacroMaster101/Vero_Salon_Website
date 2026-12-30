-- NOT YET: the site that is live now still reads likes_count, so running this
-- before the new code is deployed breaks its reviews. After the deploy, move this
-- file into supabase/migrations and push it.

-- Left from the mobile app: nothing on the site ever wrote a like or a report.
alter table stylist_reviews drop column if exists likes_count, drop column if exists reports_count;
-- "Featured" was only shown in the app.
alter table services drop column if exists is_featured;

-- Hidden since 0020, when the price list replaced them. Only if nobody ever booked them.
delete from services s
where s.slug in ('beard', 'facial') and not s.is_active
  and not exists (select 1 from bookings b where b.service_id = s.id or s.id = any(b.service_ids));
