-- Which salon a stylist works at: Pasyala, Kaleliya or both. The home page's
-- "Meet our stylists" has a switch between the two salons. Everyone already
-- on the team starts at Pasyala; change it per stylist in the owner's admin.
alter table stylists add column if not exists location text not null default 'pasyala';
do $$ begin
  alter table stylists add constraint stylists_location_check check (location in ('pasyala', 'kaleliya', 'both'));
exception when duplicate_object then null;
end $$;

-- New brand-free team photos (new file names, so no cached copy of the old
-- ones is shown). Only rows still on the old seeded photo change.
update stylists set avatar_url = replace(avatar_url, '.png', '-v2.webp')
where avatar_url in ('/images/stylists/ruwan.png', '/images/stylists/sanduni.png', '/images/stylists/tharindu.png', '/images/stylists/nadeesha.png');
