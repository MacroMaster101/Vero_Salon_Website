import { dicebearUrl } from '@/lib/avatar';

// Uploaded/seeded avatar wins; otherwise a stable DiceBear avatar seeded by the
// stylist's slug (or name), so every stylist gets a friendly default image.
export function stylistAvatarSrc(stylist: {
  slug: string;
  name: string;
  avatar_url: string | null;
}): string {
  const url = (stylist.avatar_url ?? '').trim();
  return url !== '' ? url : dicebearUrl(stylist.slug || stylist.name);
}

// "★ 4.9" + "(42 reviews)" when rated; "★ New" otherwise. Ratings are written
// by the reviews system (see lib/reviews.ts + account/review-actions.ts); a
// stylist nobody has reviewed yet has null rating / 0 count and renders as New.
// `rating == null` also covers `undefined`.
export function ratingLabel(
  rating: number | null,
  count: number,
): { stars: string; reviews: string | null } {
  if (rating != null && count > 0) {
    return { stars: `★ ${Number(rating).toFixed(1)}`, reviews: `(${count} review${count === 1 ? '' : 's'})` };
  }
  return { stars: '★ New', reviews: null };
}

/** The stylist's short description in the visitor's language; English fills in for a missing Sinhala one. */
export const stylistAbout = (s: { about?: string; about_si?: string }, locale: string) =>
  (locale === 'si' && s.about_si) || s.about || '';

/** The drawn tools a card can show (the drawings are in components/site/splash-tools.tsx). */
export const CARD_TOOLS = [
  { id: 'scissors', label: 'Scissors' }, { id: 'clippers', label: 'Clippers' }, { id: 'razor', label: 'Razor' }, { id: 'comb', label: 'Comb' }, { id: 'wax', label: 'Hair wax' },
  { id: 'dryer', label: 'Hair dryer' }, { id: 'brush', label: 'Brush' }, { id: 'spray', label: 'Spray bottle' }, { id: 'mirror', label: 'Mirror' }, { id: 'cologne', label: 'Perfume' },
  { id: 'lipstick', label: 'Lipstick' }, { id: 'polish', label: 'Nail polish' }, { id: 'flower', label: 'Flower' },
];
export const MAX_TOOLS = 3;

/** The tools beside someone's name: the ones picked in admin, else by the kind of work they do. */
export function stylistTools({ role, tags, tools }: { role: string; tags: string[]; tools?: string[] }): string[] {
  if (tools?.length) return tools;
  const work = [role, ...tags].join(' ').toLowerCase();
  if (/barber|gents|beard|fade/.test(work)) return ['clippers', 'comb', 'wax'];
  if (/beauty|facial|skin|make-?up/.test(work)) return ['mirror', 'cologne', 'brush'];
  return ['dryer', 'brush', 'spray'];
}
