-- A short description of each stylist, in English and Sinhala. Shown on the
-- stylists page and on the back of the home page's team cards. And the drawn
-- tools on their card; empty means the site picks them from the work they do.
alter table public.stylists add column if not exists about text not null default '';
alter table public.stylists add column if not exists about_si text not null default '';
alter table public.stylists add column if not exists tools text[] not null default '{}';
do $$ begin
  alter table public.stylists add constraint stylists_about_length check (char_length(about) <= 160 and char_length(about_si) <= 200);
exception when duplicate_object then null;
end $$;
do $$ begin
  alter table public.stylists add constraint stylists_tools_count check (cardinality(tools) <= 3);
exception when duplicate_object then null;
end $$;

-- The four sample stylists get a sample text, only while theirs is still empty.
update public.stylists s set about = v.about, about_si = v.about_si
from (values
  ('ruwan', 'Ruwan', 'Clean cuts and easy-to-wear colour for men. Bring a photo or just describe the look.', 'පිරිමින්ට පිළිවෙළ කැපීම් සහ ගැළපෙන වර්ණ. ඡායාරූපයක් රැගෙන එන්න, නැත්නම් කැමති මෝස්තරය කියන්න.'),
  ('sanduni', 'Sanduni', 'Cuts, styling and smooth blow-dries for women, for every day or a special one.', 'කාන්තාවන්ට කැපීම්, මෝස්තර සහ සිනිඳු බ්ලෝ-ඩ්‍රයි. සාමාන්‍ය දවසකට හෝ විශේෂ දවසකට.'),
  ('tharindu', 'Tharindu', 'Sharp fades and neat beards. Walk in for a quick tidy-up or a whole new shape.', 'පිරිසිදු ෆේඩ් සහ පිළිවෙළ රැවුල්. ඉක්මන් පිළිවෙළකට හෝ අලුත් හැඩයකට කෙලින්ම එන්න.'),
  ('nadeesha', 'Nadeesha', 'Calm, careful facials, and bridal looks planned with you before the day.', 'සන්සුන්, සැලකිලිමත් ෆේෂල් සහ ඔබත් සමඟ කලින් සැලසුම් කරන මනාලි පෙනුම.')
) as v(slug, name, about, about_si)
where s.slug = v.slug and s.name = v.name and s.about = '' and s.about_si = '';
