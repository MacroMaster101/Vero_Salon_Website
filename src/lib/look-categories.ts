// The lookbook's categories: the buttons above the photos on /lookbook. A look
// belongs to one through its tag. Name, picture and order are kept as one list in
// site_content; words that looks use but the list doesn't have yet join at the end.
// Pure, shared by the page and the dashboard.
import { z } from 'zod';
import { lookAudience, type Audience } from '@/lib/service-audience';
import type { GalleryItem } from '@/lib/supabase/types';

export const LOOK_CATEGORIES_KEY = 'look_categories';

export type LookCategory = { name: string; image_url: string };
type Look = Pick<GalleryItem, 'title' | 'tag' | 'category' | 'image_url'>;

/** Always there: looks go under these by who is in the photo, whatever their tag. */
const PEOPLE: Record<string, Audience> = { Ladies: 'her', Gents: 'him', Kids: 'kids' };
const PERSON = /^(ladies|lady|women|woman|gents?|men|man|kids?|child|children)$/i;
export const isPeople = (name: string) => PERSON.test(name.trim());

/** Close-up portraits for the salon's usual words, all the same size on a plain wall. */
const PORTRAITS = ['Ladies', 'Gents', 'Kids', 'Colour', 'Bridal', 'Hair Spa', 'Beard', 'Beauty'];
const portrait = (name: string) => (PORTRAITS.includes(name) ? `/images/pages/chips/${name.toLowerCase().replace(' ', '-')}.webp` : '');

export const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const storedSchema = z.object({ list: z.array(z.object({ name: z.string().min(1), image_url: z.string().default('') })) }).catch({ list: [] });

/** The whole list, in order. `stored`: the site_content value, if any. */
export function lookCategories(stored: unknown, looks: Pick<Look, 'tag'>[]): LookCategory[] {
  const { list } = storedSchema.parse(stored);
  const have = (name: string) => list.some((c) => same(c.name, name));
  const people = Object.keys(PEOPLE).filter((name) => !have(name)).map((name) => ({ name, image_url: portrait(name) }));
  const all = [...people, ...list];
  for (const { tag } of looks) if (tag && !isPeople(tag) && !all.some((c) => same(c.name, tag))) all.push({ name: tag, image_url: portrait(tag) });
  return all;
}

/** The looks under a category. */
export function looksOf<T extends Look>(name: string, looks: T[]): T[] {
  const who = PEOPLE[name];
  return looks.filter((g) => (who ? lookAudience(g) === who : same(g.tag, name)));
}
