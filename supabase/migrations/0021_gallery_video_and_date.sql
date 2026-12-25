-- Lookbook: an optional video per look (shown in the look's popup instead of
-- the photo, which stays as its poster), and when each look was added (shown
-- in the popup as its date). Existing looks get the date this runs.
alter table gallery add column if not exists video_url text not null default '';
alter table gallery add column if not exists created_at timestamptz not null default now();
