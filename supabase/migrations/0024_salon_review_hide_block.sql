-- Hide and block for public salon reviews (0023).
--
-- 'hidden': the owner took the review off the site but kept it, and can show
-- it again. The public read policy only allows 'approved', so hidden reviews
-- are never served.
--
-- salon_review_blocks: connections the owner blocked, by the same one-way
-- ip_hash the spam limits use (never a raw address). New reviews from a
-- blocked connection are quietly dropped by the server action. Only the
-- service-role client reads or writes this table: RLS is on with no policies
-- and the public roles have no grants.

alter table salon_reviews drop constraint if exists salon_reviews_status_check;
alter table salon_reviews add constraint salon_reviews_status_check
  check (status in ('pending', 'approved', 'hidden'));

create table if not exists salon_review_blocks (
  ip_hash    text primary key check (ip_hash <> ''),
  name       text not null default '',
  created_at timestamptz not null default now()
);

alter table salon_review_blocks enable row level security;
revoke all on salon_review_blocks from anon, authenticated;
