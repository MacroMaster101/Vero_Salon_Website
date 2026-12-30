-- The privacy policy says that personal details go from bookings older than 24 months.
-- Until now somebody had to run purge_old_bookings() by hand; the database does it itself:
-- on the 1st of every month at 20:30 UTC, 2 AM on the 2nd in Sri Lanka, when both salons are shut.
create extension if not exists pg_cron;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

-- The name makes this safe to run twice: the job is replaced, never added again.
select cron.schedule('remove-old-booking-details', '30 20 1 * *', $$select public.purge_old_bookings(24)$$);

-- What is already too old does not wait for the 1st.
select purge_old_bookings(24);
