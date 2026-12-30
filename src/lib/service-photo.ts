// Resolves the image for a service:
//   1. the admin-uploaded photo (image_url) if present — always wins;
//   2. otherwise a per-slug match from SLUG_PHOTO (bundled photos that fit
//      that exact service — service + lookbook images are shared here);
//   3. otherwise a keyword-matched category photo from the 5 bundled defaults
//      (bridal, beard, colour, facial, hair).
// `fallbackSrc` is the category default so any broken/missing image degrades to
// the *right* category picture (not a generic one) via the card's onError.
//
// To give a service its own distinct picture: upload one in Admin → Services
// (sets image_url), or drop a photo in /public and add its path to SLUG_PHOTO.
// Only list files that actually exist so cards never flicker through a broken
// image for services without a dedicated photo.
import type { Service } from '@/lib/supabase/types';

type PhotoInput = Pick<Service, 'image_url' | 'category' | 'slug' | 'name' | 'icon'>;
type Photo =
  | { type: 'img'; src: string; fallbackSrc?: string }
  | { type: 'icon' };

const DIR = '/images/pages';
const VISIT = '/images/visit';

const CATEGORY_PHOTO = {
  hair: `${DIR}/svc-hair.webp`,
  beard: `${DIR}/svc-beard.webp`,
  colour: `${DIR}/svc-colour.webp`,
  facial: `${DIR}/svc-facial.webp`,
  bridal: `${DIR}/svc-beauty.webp`,
};

// Slug → bundled photo that matches that service's title. Every current menu
// slug is covered; new services without an entry (or an admin upload) fall
// through to the category default.
const SLUG_PHOTO: Record<string, string> = {
  'hair-cut':      `${DIR}/svc-hair-cut.webp`,
  'gents-cut':     `${VISIT}/free-m.webp`,
  'ladies-cut':    `${DIR}/svc-hair.webp`,
  'kids-cut':      `${DIR}/svc-kids.webp`,
  'colour-roots':  `${DIR}/svc-colour.webp`,
  'colour-full':   `${DIR}/look-colour.webp`,
  'hair-spa':      `${DIR}/look-treatment.webp`,
  'ishori-treatment': `${VISIT}/relax-w.webp`,
  'head-massage':  `${VISIT}/relax-m.webp`,
  'head-steamer-oil-massage': `${DIR}/svc-steamer.webp`,
  'beard':         `${DIR}/svc-beard.webp`,
  'beard-cut':     `${DIR}/svc-beard.webp`,
  'facial':        `${DIR}/svc-facial.webp`,
  'cleanup':       `${DIR}/svc-cleanup.webp`,
  'herbal-facial': `${DIR}/svc-facial.webp`,
  'gold-facial':   `${DIR}/svc-gold-facial.webp`,
  'face-mask':     `${DIR}/svc-face-mask.webp`,
  'scrub':         `${DIR}/svc-scrub.webp`,
  'threading':     `${DIR}/svc-threading.webp`,
  'waxing':        `${DIR}/svc-waxing.webp`,
  'mani-pedi':     `${DIR}/svc-nails.webp`,
  'pedicure':      `${DIR}/svc-pedicure.webp`,
  'bridal':        `${DIR}/look-bridal.webp`,
  'pkg-hair-beard':          `${DIR}/svc-hair-beard.webp`,
  'pkg-hair-beard-massage':  `${DIR}/svc-packages.webp`,
  'pkg-hair-beard-cleanup':  `${DIR}/svc-pkg-cleanup.webp`,
  'pkg-hair-beard-massage-facial':  `${DIR}/svc-pkg-facial.webp`,
  'pkg-hair-beard-facial-pedicure': `${DIR}/svc-pkg-pedicure.webp`,
  'pkg-hair-scrub':  `${VISIT}/finish-m.webp`,
  'pkg-beard-scrub': `${DIR}/svc-beard-scrub.webp`,
};

// Which of the 5 bundled category images best fits this service's title.
function categoryFile(s: PhotoInput): keyof typeof CATEGORY_PHOTO {
  const hay = `${s.slug ?? ''} ${s.name ?? ''} ${s.icon ?? ''}`.toLowerCase();
  const has = (...keys: string[]) => keys.some((k) => hay.includes(k));
  if (has('bridal', 'wedding', 'makeup', 'make-up')) return 'bridal';
  if (has('beard', 'shave', 'razor', 'moustache')) return 'beard';
  if (has('colour', 'color', 'balayage', 'highlight', 'tint', 'dye')) return 'colour';
  // beauty treatments (facials, threading, waxing, mani/pedi, clean-up) → facial
  if (has('facial', 'skin', 'glow', 'thread', 'wax', 'mani', 'pedi', 'nail', 'clean')) return 'facial';
  // everything hair-side (cuts, styling, blow-dry, spa, kids, treatment) → hair
  if (has('cut', 'style', 'blow', 'spa', 'treatment', 'kid', 'trim', 'hair')) return 'hair';
  return s.category === 'beauty' ? 'facial' : 'hair';
}

export function servicePhoto(s: PhotoInput): Photo {
  const category = CATEGORY_PHOTO[categoryFile(s)];
  if (typeof s.image_url === 'string' && s.image_url.trim() !== '') {
    return { type: 'img', src: s.image_url, fallbackSrc: category };
  }
  const dedicated = s.slug ? SLUG_PHOTO[s.slug] : undefined;
  if (dedicated) return { type: 'img', src: dedicated, fallbackSrc: category };
  return { type: 'img', src: category };
}

// The bundled category photos are wide room shots; these are square close-ups of
// the same subjects, which stay clear at thumbnail size.
const CATEGORY_THUMB = ['packages', 'hair', 'grooming', 'beauty'];

/** A category's photo for a small square. A photo uploaded in the admin always wins; null when there is none. */
export function categoryThumb(slug: string, imageUrl: string | null): string | null {
  const bundled = !imageUrl || imageUrl.startsWith(`${DIR}/svc-`);
  return bundled && CATEGORY_THUMB.includes(slug) ? `${DIR}/pick-${slug}.webp` : imageUrl || null;
}
