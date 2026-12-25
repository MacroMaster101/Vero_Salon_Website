-- New brand-free photos for the lookbook and the service categories (new file
-- names, so no cached copy of an old one is shown). Only rows still on the old
-- seeded picture change; anything uploaded in Admin stays as it is.
update gallery set image_url = new.url
from (values
  ('/images/lookbook/ladies-colour.png', '/images/pages/look-colour.webp'),
  ('/images/lookbook/gents-fade.png', '/images/pages/look-fade.webp'),
  ('/images/lookbook/bridal-look.png', '/images/pages/look-bridal.webp'),
  ('/images/lookbook/hair-spa.png', '/images/pages/look-treatment.webp'),
  ('/images/lookbook/beard-grooming.png', '/images/pages/look-beard.webp'),
  ('/images/lookbook/facial-glow.png', '/images/pages/look-glow.webp')
) as new(old, url)
where gallery.image_url = new.old;

update service_categories set image_url = new.url
from (values
  ('/images/services/hair.png', '/images/pages/svc-hair.webp'),
  ('/images/services/beard.png', '/images/pages/svc-beard.webp'),
  ('/images/services/facial.png', '/images/pages/svc-facial.webp'),
  ('/images/services/bridal.png', '/images/pages/svc-beauty.webp'),
  ('/images/services/colour.png', '/images/pages/svc-colour.webp'),
  ('/images/services/colour-full.png', '/images/pages/look-colour.webp'),
  ('/images/services/kids-cut.png', '/images/pages/svc-kids.webp'),
  ('/images/services/mani-pedi.png', '/images/pages/svc-nails.webp'),
  ('/images/services/waxing.png', '/images/pages/svc-waxing.webp')
) as new(old, url)
where service_categories.image_url = new.old;

update services set image_url = new.url
from (values
  ('/images/services/hair.png', '/images/pages/svc-hair.webp'),
  ('/images/services/beard.png', '/images/pages/svc-beard.webp'),
  ('/images/services/facial.png', '/images/pages/svc-facial.webp'),
  ('/images/services/bridal.png', '/images/pages/svc-beauty.webp'),
  ('/images/services/colour.png', '/images/pages/svc-colour.webp'),
  ('/images/services/colour-full.png', '/images/pages/look-colour.webp'),
  ('/images/services/kids-cut.png', '/images/pages/svc-kids.webp'),
  ('/images/services/mani-pedi.png', '/images/pages/svc-nails.webp'),
  ('/images/services/waxing.png', '/images/pages/svc-waxing.webp'),
  ('/images/lookbook/ladies-colour.png', '/images/pages/look-colour.webp'),
  ('/images/lookbook/gents-fade.png', '/images/pages/look-fade.webp'),
  ('/images/lookbook/bridal-look.png', '/images/pages/look-bridal.webp'),
  ('/images/lookbook/hair-spa.png', '/images/pages/look-treatment.webp'),
  ('/images/lookbook/beard-grooming.png', '/images/pages/look-beard.webp'),
  ('/images/lookbook/facial-glow.png', '/images/pages/look-glow.webp')
) as new(old, url)
where services.image_url = new.old;

-- Packages shared the hair photo; it has its own now.
update service_categories set image_url = '/images/pages/svc-packages.webp'
where slug = 'packages' and image_url = '/images/pages/svc-hair.webp';
