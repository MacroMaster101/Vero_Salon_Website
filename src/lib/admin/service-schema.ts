import { LIMITS } from './form-limits';
import { isSafeImageUrl } from './image-url';
// Zod schema + slug helper for the admin "service" create/edit form. Validates
// admin input server-side before it reaches the DB.
import { z } from 'zod';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** A blank box is "nothing typed", not 0. */
const numberFromForm = (message: string) => z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number({ error: message }).int(message));

export const serviceInputSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(LIMITS.serviceName, 'That name is too long'),
    slug: z.string().trim().default(''),
    description: z.string().trim().max(LIMITS.serviceDescription, 'Keep the description under 280 letters').default(''),
    category: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Pick a category'),
    price_lkr: numberFromForm('Enter the price in whole rupees').refine((n) => n >= 0, 'Price cannot be negative').refine((n) => n <= LIMITS.price, 'That price is too high'),
    duration_min: numberFromForm('Enter the minutes, like 30 or 60').refine((n) => n > 0, 'Duration must be greater than 0')
      .refine((n) => n % 30 === 0, 'Use half-hour steps, like 30, 60 or 90').refine((n) => n <= LIMITS.minutes, 'That is longer than 12 hours'),
    icon: z.string().trim().min(1).default('scissors'),
    image_url: z.string().trim().default('').refine((v) => v === '' || isSafeImageUrl(v), 'Use an uploaded image'),
    bookable: z.coerce.boolean().default(true),
    is_active: z.coerce.boolean().default(true),
  })
  .transform((v) => ({ ...v, slug: v.slug ? slugify(v.slug) : slugify(v.name) }));

/** icons a category may use (all exist in components/ui/icon) */
export const CATEGORY_ICONS = ['scissors', 'comb', 'razor', 'drop', 'brush', 'flower', 'heart', 'crown', 'man', 'woman', 'child', 'user', 'star', 'people', 'tag', 'clock', 'eye', 'calendar', 'check', 'grid', 'pin'] as const;

export const categoryInputSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(60, 'That name is too long'),
    slug: z.string().trim().default(''),
    note: z.string().trim().max(140, 'Keep the short line under 140 letters').default(''),
    icon: z.enum(CATEGORY_ICONS).catch('scissors'),
    image_url: z.string().trim().default('').refine((v) => v === '' || isSafeImageUrl(v), 'Use an uploaded image'),
    is_active: z.coerce.boolean().default(true),
  })
  .transform((v) => ({ ...v, slug: v.slug ? slugify(v.slug) : slugify(v.name) }))
  .refine((v) => /[\p{L}\p{N}]/u.test(v.name), { message: 'Name needs a letter or number', path: ['name'] });
