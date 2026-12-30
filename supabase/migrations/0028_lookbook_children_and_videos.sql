-- Four more looks, so the lookbook has children too, and sample videos for
-- three of the first looks. A look the salon already has under the same name
-- stays as it is, and so does a video uploaded in Admin.
insert into gallery (title, tag, category, image_url, sort_order)
select v.title, v.tag, v.category, v.image_url, v.sort_order
from (values
  ('Textured Waves', 'Gents', 'Longer cut, swept back', '/images/pages/look-waves.webp', 7),
  ('Kids Cut', 'Kids', 'Quick, neat & gentle', '/images/pages/look-boy.webp', 8),
  ('Flower Braids', 'Kids', 'Neat braids for special days', '/images/pages/look-girl.webp', 9),
  ('Sleek Bob', 'Ladies', 'Chin length, smooth & shiny', '/images/pages/look-bob.webp', 10)
) as v(title, tag, category, image_url, sort_order)
where not exists (select 1 from gallery g where g.title = v.title);

update gallery set video_url = v.video
from (values
  ('/images/pages/look-colour.webp', '/videos/looks/colour.mp4'),
  ('/images/pages/look-beard.webp', '/videos/looks/beard.mp4'),
  ('/images/pages/look-bridal.webp', '/videos/looks/bridal.mp4')
) as v(photo, video)
where gallery.image_url = v.photo and gallery.video_url = '';
