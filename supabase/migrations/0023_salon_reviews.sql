-- Public salon reviews.
--
-- Any visitor can rate the salon from the home page, with no account needed.
-- A new review is saved as 'pending' and shows on the site only after the
-- owner (or a web developer) approves it on the Reviews page. These are
-- separate from stylist_reviews, which come from signed-in customers after a
-- completed booking and feed the stylists' own ratings. location is the salon
-- the visitor went to (Pasyala or Kaleliya).
--
-- Writes go through the server action with the service-role client
-- (app/(site)/review-actions.ts), which also applies the spam limits, so
-- there is no public insert policy. ip_hash (a one-way hash, never the raw
-- address) exists only for those limits and is not readable by the public.

create table if not exists salon_reviews (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null check (char_length(name) between 1 and 60),
  rating      integer not null check (rating between 1 and 5),
  comment     text not null default '' check (char_length(comment) <= 500),
  location    text not null default 'pasyala' check (location in ('pasyala', 'kaleliya')),
  status      text not null default 'pending' check (status in ('pending', 'approved')),
  ip_hash     text not null default '',
  created_at  timestamptz not null default now(),
  approved_at timestamptz
);

create index if not exists salon_reviews_status_created_idx on salon_reviews (status, created_at desc);
create index if not exists salon_reviews_ip_created_idx on salon_reviews (ip_hash, created_at desc);

alter table salon_reviews enable row level security;

-- The public sees approved reviews only, and never the ip_hash column.
create policy "public read approved salon reviews" on salon_reviews
  for select using (status = 'approved');

revoke all on salon_reviews from anon, authenticated;
grant select (id, name, rating, comment, location, status, created_at, approved_at) on salon_reviews to anon, authenticated;
