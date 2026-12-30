-- Settings only the web dev may see (site_content is readable by everyone).
-- First use: where booking alerts go (src/lib/settings/alerts.ts), instead of env values.
create table if not exists private_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table private_settings enable row level security;
revoke all on private_settings from anon;
drop policy if exists "webdev all private_settings" on private_settings;
create policy "webdev all private_settings" on private_settings for all to authenticated
  using (auth_role() = 'admin') with check (auth_role() = 'admin');
