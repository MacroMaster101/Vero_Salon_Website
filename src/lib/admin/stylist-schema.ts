// Zod schema for the admin "stylist" form. Server-side validation of admin
// input before persisting. The slug is made from the name, or typed by the web dev (stylists/actions.ts).
import { LIMITS } from './form-limits';
import { z } from 'zod';
import { CARD_TOOLS, MAX_TOOLS } from '@/lib/stylist-card';
import { isSafeImageUrl } from './image-url';

const oneLine = (v: string) => v.replace(/\s+/g, ' ').trim();
/** Longest descriptions: they have to fit the phone's card (the database checks it too). */
export const ABOUT_MAX = 160, ABOUT_SI_MAX = 200;

const cardText = {
    tags: z.string().default(''),
    about: z.string().transform(oneLine).pipe(z.string().max(ABOUT_MAX, 'Keep the description under 160 letters')).default(''),
    about_si: z.string().transform(oneLine).pipe(z.string().max(ABOUT_SI_MAX, 'Keep the Sinhala description under 200 letters')).default(''),
    tools: z.string().default(''),
};
const list = (v: string) => [...new Set(v.split(',').map(oneLine).filter(Boolean))];
const knownTools = (v: string) => CARD_TOOLS.map((x) => x.id).filter((id) => v.split(',').includes(id)).slice(0, MAX_TOOLS);

/** How many "best at" words fit on a phone's card. */
export const MOST_TAGS = 4;

/** What staff may change on their own card. Name and photo follow their profile; the rest is the owner's. */
export const myCardSchema = z.object(cardText).transform((v) => ({ about: v.about, about_si: v.about_si, tags: list(v.tags), tools: knownTools(v.tools) }))
  .refine((v) => v.tags.every((x) => x.length <= 30), 'Keep each "best at" under 30 letters');

/** The descriptions and tools only go to the database when they are filled in (or were before),
    so saving still works before migration 0030 is live. */
export function cardColumns<T extends { about: string; about_si: string; tools: string[] }>({ about, about_si, tools, ...rest }: T, had: boolean) {
  return { ...rest, ...(about || about_si || tools.length || had ? { about, about_si, tools } : {}) };
}

export const stylistInputSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(LIMITS.personName, 'That name is too long'),
    role: z.string().trim().max(LIMITS.role, 'Keep the role under 40 letters').default(''),
    avatar_url: z.string().trim().default('')
      .refine((v) => v === '' || isSafeImageUrl(v), { message: 'Use an uploaded photo or a /images/… path' }),
    is_active: z.coerce.boolean().default(true),
    location: z.enum(['pasyala', 'kaleliya', 'both']).default('pasyala'),
    ...cardText,
  })
  .transform((v) => ({
    name: v.name,
    role: v.role,
    tags: list(v.tags),
    avatar_url: v.avatar_url === '' ? null : v.avatar_url,
    is_active: v.is_active,
    location: v.location,
    about: v.about,
    about_si: v.about_si,
    tools: knownTools(v.tools),
  }));
