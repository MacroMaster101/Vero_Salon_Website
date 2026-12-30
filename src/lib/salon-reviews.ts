import { z } from 'zod';
import { FORM_FACE } from '@/lib/review-face';

// Public salon reviews: shared rules for the home-page form, its server action
// and the review summary. Pure, so it is unit-tested.

export const SALON_REVIEW_LIMITS = { name: 60, comment: 500, perHour: 3, perDay: 6 } as const;

// Collapse runs of whitespace and trim, so "  a \n\n b " is stored as "a b"
// for names, while comments keep single line breaks.
const tidyLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const tidyText = (s: string) => s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

export const salonReviewSchema = z.object({
  name: z.string().transform(tidyLine).pipe(z.string().min(1, 'Please add your name.').max(SALON_REVIEW_LIMITS.name, 'Please use a shorter name.')),
  location: z.enum(['pasyala', 'kaleliya'], { error: 'Please choose the salon you visited.' }),
  rating: z.coerce.number().int().min(1, 'Please choose a star rating.').max(5, 'Please choose a star rating.'),
  comment: z.string().default('').transform(tidyText).pipe(z.string().max(SALON_REVIEW_LIMITS.comment, 'Please keep it under 500 characters.')),
  // The drawn face the form showed; anything odd is replaced with a new one on the server.
  face: z.string().regex(FORM_FACE).optional().catch(undefined),
  // Hidden field that people never see or fill in; bots that fill every field do.
  website: z.string().default(''),
});
export type SalonReviewInput = z.input<typeof salonReviewSchema>;

export const REVIEW_SALONS = ['pasyala', 'kaleliya'] as const;
export type ReviewSalon = (typeof REVIEW_SALONS)[number];

export type RatingSummary = { count: number; average: number | null; counts: [number, number, number, number, number] };

/** Count per star (index 0 = 1★ … 4 = 5★) and the average, to one decimal. */
export function summariseRatings(ratings: number[]): RatingSummary {
  const counts: RatingSummary['counts'] = [0, 0, 0, 0, 0];
  let total = 0;
  for (const r of ratings) {
    const star = Math.round(r);
    if (star < 1 || star > 5) continue;
    counts[star - 1] = (counts[star - 1] ?? 0) + 1;
    total += star;
  }
  const count = counts.reduce((a, b) => a + b, 0);
  return { count, counts, average: count ? Math.round((total / count) * 10) / 10 : null };
}

/** The word shown under the star picker for each rating. */
export const STAR_WORDS = ['Poor', 'Okay', 'Good', 'Great', 'Loved it'] as const;
